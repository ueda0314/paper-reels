// Dalton & Fraenkel (2012) — 声のゴリラ。party の会話の裏で g が「私はゴリラ」と5回言い、replay でその声だけ取り出す。
// party ではゴリラを絵に出さない（声だけ）。replay で、声がしていた時刻に歩かせて見せる
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
// ---------- 部屋 ----------
const room=new THREE.Group();scene.add(room);
const wall=rbox(14,7,0.2,0.05,mat(0xf0dcc2,{roughness:.95}),V(0,3.5,-3.2),room);wall.castShadow=false;
rbox(14,0.22,0.1,0.03,mat(0xffffff),V(0,0.11,-3.05),room);
const flagC=[0xe76f51,0xf4a261,0x2a9d8f,0x5fa8d3,0xe9c46a];
for(let i=0;i<15;i++){const x=-3.5+i*0.5,y=3.55+0.35*Math.pow(((i%7)-3)/3,2);
 const f=mesh(new THREE.ConeGeometry(0.17,0.36,3),mat(flagC[i%5]),V(x,y,-2.95),room);f.rotation.z=PI;f.scale.z=0.15}
const woodM=mat(0xb07d56,{roughness:.6}),clothW=mat(0xfff7ee);
function table(x){const g=new THREE.Group();g.position.set(x,0,0.75);room.add(g);
 rbox(1.75,0.09,0.85,0.03,clothW,V(0,0.98,0),g);rbox(1.65,0.3,0.78,0.03,clothW,V(0,0.82,0),g);
 for(const a of [-0.72,0.72])for(const b of [-0.3,0.3])mesh(new THREE.CylinderGeometry(0.045,0.04,0.8,12),woodM,V(a,0.4,b),g);return g}
const TW=table(1.08),TM=table(-1.08);
// プレゼントとリボン
const paperM=mat(0xffe3ec),dotM=mat(0xf07aa0),blueM=mat(0x2f6fde,{roughness:.35}),redM=mat(0xe63946,{roughness:.35});
const gift=new THREE.Group();gift.position.set(-0.1,1.03,0.02);TW.add(gift);
rbox(0.52,0.36,0.44,0.02,paperM,V(0,0.18,0),gift);
for(const x of [-0.18,-0.06,0.06,0.18])for(const y of [0.08,0.19,0.3])if((Math.round((x+0.18)/0.12)+Math.round(y/0.11))%2)mesh(new THREE.SphereGeometry(0.026,14,10),dotM,V(x,y,0.215),gift).scale.z=0.3;
const bow=new THREE.Group();gift.add(bow);
rbox(0.09,0.375,0.455,0.01,blueM,V(0,0.18,0),bow);rbox(0.53,0.375,0.08,0.01,blueM,V(0,0.18,0),bow);
for(const z of [-1,1]){const b=mesh(new THREE.TorusGeometry(0.095,0.035,12,28),blueM,V(0.11*z,0.44,0),bow);b.scale.y=0.7;b.rotation.z=0.4*z}
mesh(new THREE.SphereGeometry(0.05,16,12),blueM,V(0,0.41,0),bow);
function spool(m,x){const g=new THREE.Group();g.position.set(x,1.12,0.22);TW.add(g);g.rotation.x=PI/2;
 mesh(new THREE.CylinderGeometry(0.09,0.09,0.09,28),m,V(0,0,0),g);for(const y of [-0.055,0.055])mesh(new THREE.CylinderGeometry(0.045,0.045,0.03,20),clothW,V(0,y,0),g);return g}
const spR=spool(redM,0.36),spB=spool(blueM,0.62);
const roll=mesh(new THREE.CylinderGeometry(0.06,0.06,0.6,20),paperM,V(-0.58,1.09,0.2),TW);roll.rotation.z=PI/2;roll.rotation.y=0.3;
// 飲み物とお菓子
const glassM=mat(0xbfe3f2,{transparent:true,opacity:.55,roughness:.1}),juiceM=mat(0xf59e2a,{roughness:.3});
for(const x of [-0.05,0.2,0.45]){mesh(new THREE.CylinderGeometry(0.075,0.06,0.2,20),glassM,V(x,1.13,0.2),TM);mesh(new THREE.CylinderGeometry(0.062,0.052,0.13,20),juiceM,V(x,1.1,0.2),TM)}
const bottle=new THREE.Group();bottle.position.set(0.1,1.03,-0.12);TM.add(bottle);
mesh(new THREE.CylinderGeometry(0.1,0.1,0.34,24),juiceM,V(0,0.17,0),bottle);mesh(new THREE.CylinderGeometry(0.035,0.09,0.12,20),juiceM,V(0,0.4,0),bottle);mesh(new THREE.CylinderGeometry(0.04,0.04,0.06,16),clothW,V(0,0.48,0),bottle);
mesh(new THREE.CylinderGeometry(0.24,0.14,0.13,28),mat(0x5fa8d3),V(-0.5,1.09,0.12),TM);
for(let i=0;i<14;i++){const a=i*2.4,r=0.05*Math.sqrt(i);const c=mesh(new THREE.CylinderGeometry(0.06,0.06,0.012,14),mat(0xf2c14e),V(-0.5+r*Math.cos(a),1.17+0.012*(i%3),0.12+r*Math.sin(a)),TM);c.rotation.set(0.5*Math.sin(i),0,0.5*Math.cos(i*2))}
// ---------- 人 ----------
const browM=mat(0x3a2a1a),lipM=mat(0x8c3b3b,{roughness:.5});
function face(Q,pants){for(const z of [-0.12,0.12]){const b=mesh(new THREE.CapsuleGeometry(0.013,0.07,4,8),browM,V(-0.335,0.15,z),Q.head);b.rotation.x=PI/2+(z>0?1:-1)*0.12;(Q.brows??=[]).push(b)}
 Q.mouth=mesh(new THREE.SphereGeometry(0.05,20,12),lipM,V(-0.325,-0.14,0),Q.head);
 for(const z of [-1,1])mesh(new THREE.SphereGeometry(0.075,16,12),Q.headM,V(0.02,-0.02,0.355*z),Q.head).scale.set(0.8,1.1,0.45);
 mesh(new THREE.SphereGeometry(0.318,32,20),mat(pants),V(0,0.915,0),Q.g).scale.set(1,0.76,1)}
const talk=(Q,t,k)=>Q.mouth.scale.set(0.3,0.25+k*(0.25+0.6*Math.abs(Math.sin(t*11)*Math.sin(t*4.3+1))),1-0.25*k*Math.abs(Math.sin(t*7)));
function longHair(Q,c,pony){const m=mat(c,{roughness:.7});
 if(pony)for(const z of [-1,1]){mesh(new THREE.SphereGeometry(0.06,16,12),mat(0xe63972),V(0.06,0.1,0.38*z),Q.head);limb(V(0.06,0.06,0.45*z),V(0.04,-0.32,0.5*z),0.1,m,Q.head)}
 else{mesh(new THREE.CapsuleGeometry(0.3,0.32,8,24),m,V(0.13,-0.14,0),Q.head).scale.set(0.75,1,1.2)}}
const mk=(x,shirt,pants,hair)=>{const Q=person({seated:false,shirt,pants,hair,pos:V(x,0,0),rotY:PI/2});face(Q,pants);Q.x=x;return Q};
const w1=mk(0.68,0xe76f51,0x6d597a,0x4a2c1a),w2=mk(1.5,0xe9b949,0x3d5a80,0x1f1a1a);longHair(w1,0x4a2c1a,false);longHair(w2,0x1f1a1a,true);
const m1=mk(-0.68,0x6b8f9c,0x3d405b,0x2b2118),m2=mk(-1.5,0x8d99ae,0x4a4f5a,0x6b4a2e);
const four={w1,w2,m1,m2};
// 聞いている人（ヘッドホン）
const L0=person({seated:false,shirt:0x3a86c8,pants:0x2b2d42,hair:0x2b1d14});face(L0,0x2b2d42);
const hpM=mat(0x22242c,{roughness:.35}),hpR=mat(0xffe14d);
const band=mesh(new THREE.TorusGeometry(0.41,0.035,12,40,PI),hpM,V(0.02,0.02,0),L0.head);band.rotation.y=PI/2;
for(const z of [-1,1]){const c=mesh(new THREE.CylinderGeometry(0.15,0.15,0.11,28),hpM,V(0.02,-0.02,0.42*z),L0.head);c.rotation.x=PI/2;const d=mesh(new THREE.CylinderGeometry(0.08,0.08,0.12,24),hpR,V(0.02,-0.02,0.425*z),L0.head);d.rotation.x=PI/2}
// 論文の「1人の男」
const man=person({seated:false,shirt:0x4b4e57,pants:0x33353c,hair:0x17171a});face(man,0x33353c);
// ゴリラ（この動画の種明かし用）
const gor=new THREE.Group();scene.add(gor);
const fur=mat(0x45403f,{roughness:.95}),gf=mat(0x927b6d,{roughness:.8}),eyW=mat(0xffffff),eyB=mat(0x111111);
mesh(new THREE.CapsuleGeometry(0.42,0.5,8,20),fur,V(0,1.25,0),gor).scale.set(1,1,1.15);
mesh(new THREE.SphereGeometry(0.3,24,16),mat(0x444143,{roughness:.9}),V(-0.22,1.3,0),gor).scale.set(0.6,1,1.2);
const gh=new THREE.Group();gh.position.set(-0.05,1.98,0);gor.add(gh);
mesh(new THREE.SphereGeometry(0.3,32,24),fur,V(0,0,0),gh).scale.set(1,1.05,1);
mesh(new THREE.SphereGeometry(0.2,24,16),gf,V(-0.19,-0.06,0),gh).scale.set(0.7,0.9,1.15);
rbox(0.12,0.08,0.42,0.03,fur,V(-0.22,0.1,0),gh);
for(const z of [-0.09,0.09]){mesh(new THREE.SphereGeometry(0.045,12,10),eyW,V(-0.3,0.03,z),gh);mesh(new THREE.SphereGeometry(0.025,12,10),eyB,V(-0.34,0.03,z),gh)}
const gMouth=mesh(new THREE.SphereGeometry(0.06,20,12),mat(0x5a1f1f),V(-0.325,-0.15,0),gh);
const ga=[],gl=[];for(const s of [1,-1]){const a=new THREE.Group();a.position.set(0,1.58,0.5*s);gor.add(a);
 limb(V(0,0,0),V(0,-0.5,0),0.14,fur,a);const f=new THREE.Group();f.position.set(0,-0.5,0);a.add(f);limb(V(0,0,0),V(0,-0.5,0),0.13,fur,f);mesh(new THREE.SphereGeometry(0.15,16,12),gf,V(0,-0.58,0),f);ga.push({a,f});
 const l=new THREE.Group();l.position.set(0,0.82,0.22*s);gor.add(l);limb(V(0,0,0),V(0,-0.68,0),0.17,fur,l);rbox(0.36,0.12,0.22,0.05,gf,V(-0.08,-0.76,0),l);gl.push(l)}
gor.rotation.y=PI/2;
function gorPose(t,walk,k){const s=walk*Math.sin(t*6);gl[0].rotation.z=0.4*s;gl[1].rotation.z=-0.4*s;ga[0].a.rotation.z=-(0.15-0.35*s);ga[1].a.rotation.z=-(0.15+0.35*s);ga.forEach(g=>g.f.rotation.z=-0.3);
 gor.position.y=0.04*Math.abs(s);gMouth.scale.set(0.35,0.2+k*(0.3+0.7*Math.abs(Math.sin(t*12))),1)}
// ---------- 20人 ----------
const crowdG=new THREE.Group();scene.add(crowdG);const F=[];
for(let i=0;i<20;i++){const q=new THREE.Group();crowdG.add(q);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(0.1,0.16,6,14),m,V(0,0.19,0),q);mesh(new THREE.SphereGeometry(0.1,18,14),m,V(0,0.47,0),q);const miss=i%10<7;
 F.push({q,m,miss,x0:((i%5)-2)*0.4,z0:(Math.floor(i/5)-1.5)*0.5})}
let a_=0,b_=0;F.forEach(f=>{if(f.miss){const k=a_++;f.x1=-1.28+(k%4)*0.36;f.z1=(Math.floor(k/4)-1.5)*0.56}else{const k=b_++;f.x1=0.54+(k%2)*0.4;f.z1=(Math.floor(k/2)-1.5)*0.56}});
const cG=new THREE.Color(0x9aa5b1),cR=new THREE.Color(0xe63946),cT=new THREE.Color(0x2a9d8f);
const crowd=k=>F.forEach(f=>{f.q.position.set(lerp(f.x0,f.x1,k),0.12*Math.sin(PI*k),lerp(f.z0,f.z1,k));f.m.color.copy(cG).lerp(f.miss?cR:cT,k)});

const wide=[V(0,2.5,10.6),V(0,1.75,0)],women=[V(1.0,2.1,8.0),V(0.85,1.72,0.2)];
const SHOTS={
 hook:[V(0,2.1,5.6),V(0,1.75,0),V(0,2.05,5.0),V(0,1.78,0),'dark',34],
 task:[V(1.1,2.5,7.4),V(1.07,1.75,0.3),V(1.1,2.4,6.9),V(1.07,1.75,0.3),'cream',34],
 party:[...wide,...women,'cream',34],
 answer:[V(1.07,2.4,6.9),V(1.07,1.75,0.3),V(1.05,2.4,6.4),V(1.04,1.77,0.3),'cream',34],
 exp:[V(0,5.6,11.2),V(0,1.75,0.4),V(0,5.5,10.8),V(0,1.75,0.4),'sky',34],
 voice:[V(0,5.5,10.8),V(0,1.75,0.4),V(0,5.4,10.4),V(0,1.75,0.4),'sky',34],
 predict:[V(0,2.15,6.6),V(0,2.0,0),V(0,2.15,6.2),V(0,2.0,0),'lav',34],
 result:[V(0,8.4,5.0),V(0,0.1,-0.35),V(0,8.2,4.9),V(0,0.1,-0.35),'mint',34],
 twist:[...wide,V(0,2.4,10.0),V(0,1.75,0),'dark',34],
 replay:[V(0,2.4,10.0),V(0,1.75,0),V(0,2.3,9.4),V(0,1.75,0.2),'dark',34],
 end:[V(0,2.0,8.6),V(0,1.7,2.0),V(0,2.0,7.6),V(0,1.75,2.0),'dark',34],
};
const on=(u,a)=>[eout((u-a)/0.2),0,back((u-a)/0.3)];
const speaking=(s,who,u)=>(s.lines||[]).some(l=>l.who===who&&u>=l.at&&u<l.at+l.dur)?1:0;
const show=(o,v)=>{o.visible=v};
// dim: 種明かしで、ほかの4人を引っこめる
function party(u,t,s){for(const k in four){const Q=four[k],sp=speaking(s,k,u),mate={w1:1,w2:-1,m1:-1,m2:1}[k];
 Q.g.rotation.y=PI/2;Q.head.rotation.y=0.38*mate*(0.7+0.3*Math.sin(t*0.9+Q.x));Q.head.rotation.z=0.05*sp*Math.sin(t*5);talk(Q,t+Q.x,sp);
 Q.pose(0,0.62+0.1*Math.sin(t*2.6+Q.x*3),0.95);Q.pose(1,0.62+0.1*Math.sin(t*2.2+Q.x*5),0.95)}}

function update(id,u,t,s){
 const L={},len=s.len;
 for(const k in four){show(four[k].g,true);four[k].head.rotation.set(0,0,0)}
 [L0.g,man.g,gor,crowdG].forEach(o=>show(o,false));show(room,true);show(bow,false);show(spR,true);show(spB,true);
 L0.head.rotation.set(0,0,0);L0.brows.forEach(b=>b.position.y=0.15);L0.pose(0,0.25,0.5);L0.pose(1,0.25,0.5);talk(L0,t,0);
 const solo=()=>{for(const k in four)show(four[k].g,false);show(room,false);show(L0.g,true);L0.g.position.set(0,0,0);L0.g.rotation.y=PI/2};
 if(id==='hook'){solo();L0.head.rotation.x=0.06*Math.sin(t*2.2);L0.pose(0,2.35,1.75,0.25);L0.pose(1,2.35,1.75,-0.25)}
 if(id==='task'||id==='party'){party(u,t,s);
 }
 if(id==='answer'){party(u,t,s);const k=back((u-0.75)/0.35);show(bow,u>0.75);bow.scale.setScalar(Math.max(0.01,k));show(spB,u<0.75)}
 if(id==='exp'||id==='voice'){party(u,t,s);show(L0.g,true);L0.g.position.set(0,0,3.0);L0.g.rotation.y=-PI/2;
  for(const k in four)talk(four[k],t*1.1+four[k].x,1);
  const f=id==='voice'?1:eout((u-3.4)/0.3);L.w=['この2人に集中','y',V(1.08,2.72,0),f,0,id==='voice'?1:back((u-3.4)/0.3)];
  if(id==='voice'){show(man.g,true);const p=clamp((u-0.2)/(len-0.2));man.g.position.set(-0.62*eio((p-0.55)/0.4),0.03*Math.abs(Math.sin(t*6)),lerp(-2.4,2.0,p));man.g.rotation.y=PI/2;
   man.pose(0,0.1+0.4*Math.sin(t*6),0.3);man.pose(1,0.1-0.4*Math.sin(t*6),0.3);talk(man,t,1);
   L.w[3]=1-eout((u-0.3)/0.3);
   L.s=['19秒間','y',V(1.08,2.72,0),...on(u,2.1)];
   L.g=['私はゴリラ','',wpos(man.head).add(V(0.02,0.5,0)),...on(u,3.9),true]}}
 if(id==='predict'){solo();const k=eout((u-1.7)/0.2);L0.brows.forEach(b=>b.position.y=0.15+0.05*k);L0.head.rotation.y=-0.45*k;L0.mouth.scale.set(0.3,0.25+0.8*k,1-0.35*k);
  L.a=['えっ？','',V(0.1,2.42,0),...on(u,1.7),true]}
 if(id==='result'){for(const k in four)show(four[k].g,false);show(room,false);show(crowdG,true);crowd(eio(clamp((u-1.1)/0.6)));
  L.a=['気づかず 14人','red',V(-0.74,0.5,-1.3),...on(u,1.5)];L.b=['気づいた 6人','teal',V(0.74,0.5,-1.3),...on(u,2.1)]}
 if(id==='twist'){party(0,t*0.3,{});show(bow,false)}
 if(id==='replay'){party(u,t,{});show(gor,true);const p=clamp(u/len);gor.position.set(0,0,lerp(-2.5,2.0,p));gorPose(t,1,speaking(s,'g',u));
  const g=(s.lines||[]).filter(l=>l.who==='g'&&u>=l.at&&u<l.at+l.dur+0.35)[0];
  if(g)L['g'+g.at]=['私はゴリラ','',wpos(gh).add(V(0.02,0.42,0)),1,0,1.25*back((u-g.at)/0.2),true]}
 if(['end','cite','outro'].includes(id)){party(0,t,{});show(gor,true);gor.position.set(0,0,2.0);gorPose(t,0,0);gh.rotation.x=id==='end'?0.22*eout(u/0.4):0.22}else gh.rotation.x=0;
 return L}
return {SHOTS,update};
}
