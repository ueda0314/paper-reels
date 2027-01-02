// Dawson et al. (2017) 誕生日ケーキのろうそくと菌。パーティー／実験室／グラフの3つのセットをカットでつなぐ
await document.fonts.load('900 40px JP');
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,camera,sun,hemi,rim}=K;
const box=(w,h,d,m,p,par)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,par);
const cyl=(r1,r2,h,m,p,par,n=64)=>mesh(new THREE.CylinderGeometry(r1,r2,h,n),m,p,par);
const ball=(r,m,p,par)=>mesh(new THREE.SphereGeometry(r,20,14),m,p,par);
const flat=o=>{o.castShadow=false;return o};
const rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(77);
const inkM=mat(0x16181f,{roughness:.5}),white=mat(0xffffff,{roughness:.6}),creamM=mat(0xfff6e6,{roughness:.42}),woodM=mat(0xc79a63,{roughness:.8}),wood2=mat(0x9a6b3f,{roughness:.8});
const party=new THREE.Group(),lab=new THREE.Group(),st=new THREE.Group();scene.add(party,lab,st);

// ---- ブロック人形（正面は +z）----
function doll(o){const g=new THREE.Group();(o.parent||scene).add(g);const P={g};
 const top=mat(o.top),leg=mat(0x343a46),skin=mat(0xeab483,{roughness:.65}),hair=mat(o.hair??0x2d2a32,{roughness:.8});
 const body=new THREE.Group();body.position.y=0.72;g.add(body);P.body=body;
 rbox(0.62,0.64,0.34,0.035,top,V(0,0.32,0),body);
 for(const s of [-1,1]){rbox(0.28,0.7,0.28,0.03,leg,V(0.155*s,0.37,0),g);rbox(0.29,0.11,0.38,0.03,inkM,V(0.155*s,0.055,0.05),g)}
 if(o.coat){rbox(0.66,0.8,0.38,0.04,white,V(0,0.24,-0.01),body);rbox(0.2,0.5,0.02,0.01,top,V(0,0.38,0.185),body)}
 P.arms=[];for(const s of [-1,1]){const a=new THREE.Group();a.position.set(0.42*s,0.56,0);body.add(a);rbox(0.2,0.42,0.24,0.03,o.coat?white:top,V(0,-0.16,0),a);rbox(0.19,0.2,0.23,0.03,skin,V(0,-0.44,0),a);P.arms.push(a)}
 const H=new THREE.Group();H.position.y=0.68;body.add(H);P.head=H;
 rbox(0.56,0.52,0.52,0.05,skin,V(0,0.27,0),H);rbox(0.6,0.15,0.56,0.04,hair,V(0,0.5,-0.01),H);rbox(0.6,0.34,0.14,0.04,hair,V(0,0.36,-0.22),H);
 if(o.hat){const h=cyl(0.005,0.2,0.42,mat(o.hat),V(0,0.77,0),H,24);ball(0.06,white,V(0,0.99,0),H)}
 P.eyes=[];P.brows=[];for(const s of [-1,1]){P.eyes.push(box(0.075,0.11,0.02,inkM,V(0.12*s,0.29,0.262),H));P.brows.push(box(0.12,0.028,0.02,inkM,V(0.12*s,0.39,0.264),H));
  if(o.glasses){const t=mesh(new THREE.TorusGeometry(0.085,0.013,8,24),inkM,V(0.12*s,0.29,0.28),H)}}
 P.mouth=box(0.15,0.03,0.02,inkM,V(0,0.13,0.263),H);P.o=cyl(0.045,0.045,0.03,inkM,V(0,0.13,0.262),H,20);P.o.rotation.x=Math.PI/2;
 P.smile=new THREE.Group();H.add(P.smile);box(0.16,0.03,0.02,inkM,V(0,0.115,0.263),P.smile);for(const s of [-1,1])box(0.03,0.055,0.02,inkM,V(0.09*s,0.14,0.263),P.smile);
 P.cheeks=[-1,1].map(s=>{const c=ball(0.075,mat(0xf08a6c,{roughness:.7}),V(0.2*s,0.14,0.235),H);return c});
 P.nose=ball(0.05,mat(0xe2574c),V(0,0.21,0.275),H);
 if(o.pos)g.position.copy(o.pos);const ry=o.rotY||0;
 P.reset=()=>{g.visible=true;g.rotation.y=ry;body.rotation.set(0,0,0);H.rotation.set(0,0,0);P.arms.forEach(a=>a.rotation.set(0,0,0));P.mouth.visible=false;P.mouth.scale.set(1,1,1);P.smile.visible=true;P.o.visible=false;P.cheeks.forEach(c=>c.scale.setScalar(0.001));P.nose.visible=false;P.brows.forEach(b=>{b.rotation.z=0;b.position.y=0.39});P.eyes.forEach(e=>e.scale.set(1,1,1))};
 P.face=k=>{P.smile.visible=k==='smile';P.mouth.visible=k==='flat'||k==='talk';P.o.visible=k==='o'};
 P.talk=t=>{P.face('talk');P.mouth.scale.set(0.8,2.4+1.8*Math.sin(t*24),1)};
 P.worry=k=>{P.brows[0].rotation.z=0.35*k;P.brows[1].rotation.z=-0.35*k;P.brows.forEach(b=>b.position.y=0.39+0.03*k)};
 // 息をためる(k<0)→吹く(k>0)
 P.blow=(inh,out)=>{body.rotation.x=-0.1*inh+0.3*out;H.rotation.x=-0.08*inh+0.12*out;P.face(out>0.05||inh>0.3?'o':'smile');P.cheeks.forEach(c=>c.scale.setScalar(Math.max(0.001,Math.max(inh,out*0.8))));P.eyes.forEach(e=>e.scale.set(1,1-0.75*out,1))};
 P.reset();return P}

// ---- ろうそく ----
const flameG=new THREE.SphereGeometry(1,16,16);{const p=flameG.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);const q=y>0?1-0.85*Math.pow(y,1.2):1;p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q);if(y>0)p.setY(i,y*2.1)}flameG.computeVertexNormals()}
const flO=new THREE.MeshBasicMaterial({color:0xff8a1e,transparent:true,opacity:.9,toneMapped:false}),flI=new THREE.MeshBasicMaterial({color:0xfff0a0,toneMapped:false});
const CC=[0xef476f,0x3fa7d6,0xffc43d,0x59cd90,0xf79d84];
const smokeM=new THREE.MeshBasicMaterial({color:0xd9dde6,transparent:true,opacity:.35,depthWrite:false});
function candle(par,x,y,z,r,h,i){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);cyl(r,r,h,mat(CC[i%5],{roughness:.4}),V(0,h/2,0),g,16);
 for(let k=0;k<3;k++){const b=mesh(new THREE.TorusGeometry(r*1.02,r*0.16,6,16),white,V(0,h*(0.25+0.25*k),0),g);b.rotation.x=Math.PI/2+0.35;b.castShadow=false}
 cyl(r*.14,r*.14,r*1.2,inkM,V(0,h+r*.5,0),g,6);
 const f=new THREE.Group();f.position.y=h+r*1.9;g.add(f);const a=new THREE.Mesh(flameG,flO),b=new THREE.Mesh(flameG,flI);a.scale.setScalar(r*1.9);b.scale.setScalar(r*1.0);a.position.y=r*.9;b.position.y=r*.5;f.add(a,b);
 const sm=[0,1,2,3].map(()=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),smokeM);g.add(s);return s});
 // off = 消えてからの秒（負なら燃えている）, wind = 息の強さ
 const ph=i*1.7;g.userData.set=(t,off,wind,dx,dz)=>{const on=off<0;f.visible=on||off<0.1;const q=on?1:Math.max(0.01,1-off/0.1);f.scale.set(q*(1+0.06*Math.sin(t*21+ph)),q*(1+0.14*Math.sin(t*17+ph*2)),q);
  const w=wind+0.06*Math.sin(t*9+ph);f.rotation.set(dz*w*1.3,0,-dx*w*1.3);
  sm.forEach((s,k)=>{const o=off-0.06-0.16*k;s.visible=o>0&&o<1.5;if(s.visible){s.position.set(Math.sin(o*5+ph+k)*r*1.2+dx*.12*o,h+r*2+o*r*9,dz*.12*o);s.scale.setScalar((0.7+2.2*o)*Math.min(1,o*5)*Math.max(0.01,1-o/1.5))}})};
 return g}

// ---- パーティー ----
const wall=mat(0x3c4f86,{roughness:.95});flat(box(40,14,0.1,wall,V(0,4,-3.4),party));flat(box(40,0.1,20,mat(0x8a5a3c,{roughness:.9}),V(0,-0.02,1.5),party));
const gar=[];for(let r=0;r<2;r++)for(let i=0;i<15;i++){const x=-3.5+i*0.5,y=3.55-r*0.0+0.045*(x*x)*(r?0.5:0.8)+r*0.55-0.25;const f=mesh(new THREE.ConeGeometry(0.19,0.36,3),mat(CC[(i+r*2)%5],{roughness:.8}),V(x,y,-3.25),party);f.rotation.set(Math.PI,0,0);f.scale.z=0.12;f.castShadow=false;gar.push(f)}
const balloons=[[-2.3,2.4,-2.6,0],[-2.75,2.0,-2.4,2],[-1.95,1.95,-2.7,1],[2.3,2.45,-2.6,3],[2.75,2.0,-2.4,4],[1.95,1.9,-2.7,0]].map(([x,y,z,c])=>{const b=ball(0.3,mat(CC[c],{roughness:.22}),V(x,y,z),party);b.scale.set(1,1.18,1);cyl(.008,.008,1.6,white,V(x,y-1.1,z),party,6);return b});
cyl(1.75,1.75,0.09,mat(0xfff0f0,{roughness:.8}),V(0,0.9,0),party);cyl(1.76,1.84,0.34,mat(0xf4b6b6,{roughness:.9}),V(0,0.72,0),party);cyl(0.14,0.2,0.7,wood2,V(0,0.35,0),party);
const TY=0.945;
const cake=new THREE.Group();cake.position.set(0,TY,0.15);party.add(cake);
cyl(0.8,0.72,0.05,mat(0xe9eef5,{roughness:.2,metalness:.3}),V(0,0.025,0),cake);
const prof=[[0,0],[.62,0],[.645,.03],[.645,.38],[.62,.425],[.57,.44],[0,.44]].map(a=>new THREE.Vector2(a[0],a[1]));
mesh(new THREE.LatheGeometry(prof,72),creamM,V(0,0.05,0),cake);
function straw(par,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);par.add(g);mesh(new THREE.LatheGeometry([[0,0],[.06,.0],[.085,.035],[.083,.07],[.055,.125],[.025,.155],[0,.16]].map(a=>new THREE.Vector2(...a)),24),mat(0xe0303c,{roughness:.25}),V(0,0,0),g);for(let i=0;i<14;i++){const h=.03+.1*((i*.618)%1),a=i*2.4,rr=h<.07?.084:.084-(h-.07)*.55;ball(.006,mat(0xffe08a),V(Math.cos(a)*rr,h,Math.sin(a)*rr),g).castShadow=false}return g}
function puff(par,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);par.add(g);[[.075,.03],[.055,.08],[.03,.12]].forEach(([r,h])=>{ball(r,creamM,V(0,h,0),g).scale.y=.7});return g}
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;(i%2?puff:straw)(cake,Math.cos(a)*0.5,0.49,Math.sin(a)*0.5,i%2?1:1)}
for(let i=0;i<26;i++){const a=i/26*Math.PI*2;ball(0.05,mat(0xffd1d9,{roughness:.5}),V(Math.cos(a)*0.655,0.08,Math.sin(a)*0.655),cake)}
const pc=[];for(let i=0;i<7;i++){const a=i/6*Math.PI*2,r=i===6?0:0.25;pc.push(candle(cake,Math.cos(a)*r,0.48,Math.sin(a)*r,0.026,0.34,i))}
const fire=new THREE.PointLight(0xffa040,0,6,1.6);fire.position.set(0,1.95,0.3);party.add(fire);
const kid=doll({parent:party,top:0xffb400,hat:0xef476f,hair:0x6b3f22,pos:V(0,0.12,-1.05)});
const fr=[doll({parent:party,top:0x3fa7d6,hat:0xffc43d,pos:V(-1.0,0.12,-1.35),rotY:0.45}),doll({parent:party,top:0x59cd90,hat:0x3fa7d6,hair:0x4a2c20,pos:V(1.0,0.12,-1.35),rotY:-0.45})];
// 切り分けたケーキ
const slice=new THREE.Group();party.add(slice);cyl(0.42,0.34,0.035,white,V(0,0.02,0),slice);
{const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0.27,0.6);sh.quadraticCurveTo(0,0.68,-0.27,0.6);sh.lineTo(0,0);const ex=(h,m,y)=>{const o=mesh(new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}),m,V(0,y,0.32),slice);o.rotation.x=-Math.PI/2;return o};
 const sp=mat(0xf3c877,{roughness:.9});ex(0.13,sp,0.04);ex(0.035,creamM,0.17);ex(0.13,sp,0.205);const tp=ex(0.055,creamM,0.335);tp.scale.set(1.04,1.02,1);straw(slice,0,0.39,-0.12,1.15);puff(slice,0,0.39,-0.24,1)}

// ---- 息の粒 ----
const drops=[];{const g=new THREE.SphereGeometry(1,10,8),m=new THREE.MeshStandardMaterial({color:0xcfefff,roughness:.1,transparent:true,opacity:.85,emissive:0x5fb8e0,emissiveIntensity:.5});for(let i=0;i<110;i++){const o=new THREE.Mesh(g,m);o.visible=false;scene.add(o);drops.push({o,d:rnd()*1,a:rnd()*6.28,r:Math.sqrt(rnd()),s:0.5+rnd(),v:0.8+rnd()*.5})}}
// from→to へ k秒間吹く。u0=吹き始めからの秒
function breath(from,to,u0,dur,spread,size){drops.forEach(p=>{const st=p.d*dur,q=(u0-st)*p.v/0.42;const v=u0>0&&q>0&&q<1.0;p.o.visible=v;if(!v)return;const e=1-Math.pow(1-q,1.6);p.o.position.lerpVectors(from,to,e);const w=spread*p.r*q;p.o.position.x+=Math.cos(p.a)*w;p.o.position.z+=Math.sin(p.a)*w*.9;p.o.position.y+=Math.sin(p.a*3)*w*.18+0.05*Math.sin(q*3.1);p.o.scale.setScalar(size*p.s)})}
const mouthOf=P=>P.head.localToWorld(V(0,0.13,0.34));

// ---- 菌（こまかい形は演出）----
const gM=[0x59b36a,0x8a6fd1,0x3fa0a8].map(c=>mat(c,{roughness:.4}));
function germ(par,i){const g=new THREE.Group();par.add(g);const b=mesh(new THREE.CapsuleGeometry(0.075,0.09,8,16),gM[i%3],V(0,0.12,0),g);for(const s of [-1,1]){const e=ball(0.022,white,V(0.032*s,0.155,0.068),g);ball(0.011,inkM,V(0.032*s,0.155,0.088),g)}return g}

// ---- 実験室 ----
flat(box(40,14,0.1,mat(0x4f93a1,{roughness:.95}),V(0,4,-3.2),lab));flat(box(40,0.1,20,mat(0x3f7482,{roughness:.9}),V(0,-0.02,1.5),lab));
for(const y of [2.6,3.5]){flat(box(6,0.07,0.5,white,V(0,y,-2.95),lab));for(let i=0;i<9;i++){const h=.28+.2*rnd();cyl(.1,.12,h,mat([0x9fd3e0,0xf2c879,0xb8e0b0,0xe9a6a6][i%4],{roughness:.2,transparent:true,opacity:.85}),V(-2.5+i*.62,y+.03+h/2,-2.9),lab,20)}}
box(5.2,0.1,2.3,mat(0x2f5f74,{roughness:.6}),V(0,0.9,0.1),lab);for(const x of [-2.1,2.1])for(const z of [-.7,.9])box(.1,.9,.1,mat(0x9aa5b1),V(x*1.15,.45,z),lab);
const LY=0.95;
function fake(par,pos,withC=true){const g=new THREE.Group();g.position.copy(pos);par.add(g);const F={g};
 F.foam=new THREE.Group();g.add(F.foam);cyl(0.8,0.8,0.3,mat(0xf4f8fb,{roughness:.95}),V(0,0.15,0),F.foam);const gr=mat(0xdfe8ee,{roughness:1});for(let i=0;i<46;i++){const a=rnd()*6.28;ball(0.035+rnd()*.02,gr,V(Math.cos(a)*.785,.03+rnd()*.24,Math.sin(a)*.785),F.foam).castShadow=false}
 F.foil=cyl(0.83,0.83,0.015,mat(0xbfc7cf,{roughness:.18,metalness:.9}),V(0,0.31,0),g);
 F.cream=new THREE.Group();F.cream.position.y=0.32;g.add(F.cream);mesh(new THREE.LatheGeometry([[0,0],[.76,0],[.78,.03],[.75,.07],[.6,.085],[0,.08]].map(a=>new THREE.Vector2(...a)),64),creamM,V(0,0,0),F.cream);
 for(let k=1;k<6;k++){const r=mesh(new THREE.TorusGeometry(.13*k,.014,8,48),creamM,V(0,.082,0),F.cream);r.rotation.x=Math.PI/2}
 F.c=[];if(withC)for(let i=0;i<17;i++){const o=i<6?[.3,i/6]:[.6,(i-6)/11];F.c.push(candle(g,Math.cos(o[1]*6.283)*o[0],.37,Math.sin(o[1]*6.283)*o[0],.022,.5,i))}
 F.reset=()=>{g.visible=true;F.foam.scale.setScalar(1);F.foil.position.y=.31;F.foil.visible=F.cream.visible=true;F.cream.position.y=.32;F.cream.scale.setScalar(1);F.c.forEach(c=>{c.visible=true;c.scale.setScalar(1)})};return F}
const fk=fake(lab,V(0,LY,0.25)),f1=fake(lab,V(-.9,LY,0.3),false),f2=fake(lab,V(.9,LY,0.3),false);
const sub=doll({parent:lab,top:0xe76f51,hair:0x4a2c20,pos:V(0,0.16,-1.0)});
const sci=doll({parent:lab,top:0x3d5a80,coat:true,glasses:true,hair:0x8d99ae,pos:V(0,0.1,-0.85)});
const lights=new THREE.PointLight(0xffa040,0,5,1.6);lights.position.set(0,2.2,.4);lab.add(lights);
const row=new THREE.Group();lab.add(row);const rowD=[];for(let i=0;i<11;i++){const b=i>5?1:0;rowD.push(doll({parent:row,top:CC[i%5],hair:[0x2d2a32,0x6b3f22,0x4a2c20][i%3],pos:V(b?(i-8)*.68:(i-2.5)*.68,b?.55:0,b?-.95:0)}))}flat(box(4.4,.55,.8,mat(0xb9c8cf),V(0,.275,-.95),row));row.position.z=1.2;
// ピザ
const pizza=new THREE.Group();lab.add(pizza);{const sh=new THREE.Shape();sh.moveTo(0,-.34);sh.lineTo(.22,.2);sh.lineTo(-.22,.2);sh.lineTo(0,-.34);const e=mesh(new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false}),mat(0xf6c445,{roughness:.5}),null,pizza);const c=mesh(new THREE.CapsuleGeometry(.05,.4,6,12),mat(0xc98540,{roughness:.8}),V(0,.22,.02),pizza);c.rotation.z=Math.PI/2;
 for(const [x,y] of [[0,-.12],[-.08,.08],[.09,.06]]){const s=cyl(.05,.05,.02,mat(0xc1352b),V(x,y,.045),pizza,20);s.rotation.x=Math.PI/2}}
const steam=[0,1,2].map(()=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),smokeM);lab.add(s);return s});
const bites=[[-.0,-.33],[.1,-.2]].map(([x,y])=>{const b=ball(.1,mat(0xeab483),V(x,y,.0),pizza);b.visible=false;return b});
// 論文
const paper=new THREE.Group();lab.add(paper);{const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,900,1200);g.fillStyle='#16181f';g.font='900 58px JP';['Bacterial Transfer','Associated with','Blowing Out Candles','on a Birthday Cake'].forEach((s,i)=>g.fillText(s,70,140+i*78));g.font='700 36px JP';g.fillStyle='#555';g.fillText('Dawson et al. (2017)',70,500);g.fillStyle='#cfd4da';for(let i=0;i<14;i++)g.fillRect(70,570+i*42,i%5===4?460:760,16);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;box(1.5,2,.03,white,V(0,0,0),paper);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2),new THREE.MeshBasicMaterial({map:t}));p.position.z=.02;paper.add(p)}

// ---- グラフ（高さは菌の数に比例。S=1個あたり）----
flat(box(1600,.1,900,mat(0xdff3ec,{roughness:.95}),V(0,-.05,0),st));
const mk=(x,c)=>{const g=new THREE.Group();g.position.x=x;st.add(g);const b=box(1.35,1,1.1,mat(c,{roughness:.5}),V(0,.5,0),g);return g};
const bN=mk(-1.15,0x8b93a1),bB=mk(1.15,0xffb400);
const gs=[];for(let i=0;i<9;i++)gs.push(germ(st,i));
const S=3/2889;

const v=a=>V(...a);
// [開始秒, カメラ, 注視点, 画角, 終わりのカメラ, 終わりの注視点]
const CUTS={
 hook:[[0,[.5,2.9,7.2],[0,1.72,0],36,[.1,2.6,6.2],[0,1.72,0]]],
 ask:[[0,[-1.9,2.9,6.0],[0,1.65,0],36,[1.4,2.8,5.9],[0,1.65,0]],[2.25,[0,2.6,6.2],[0,1.35,1.0],30,[0,2.45,5.6],[0,1.35,1.0]]],
 study:[[0,[3.6,2.5,2.9],[0,1.62,-.25],34,[3.2,2.4,2.4],[0,1.6,-.25]],[2.45,[0,2.0,7.6],[0,1.75,1.2],32,[0,2.0,7.0],[0,1.75,1.2]]],
 cake:[[0,[1,3.6,6.8],[0,1.35,.25],30,[-.3,3.5,6.1],[0,1.4,.25]]],
 pizza:[[0,[.4,2.2,4.8],[0,1.72,-.9],32,[.1,2.1,4.1],[0,1.72,-.9]],[2.35,[2.6,3.2,5.6],[0,1.6,-.3],32,[1.7,3.1,5.7],[0,1.6,-.3]]],
 blow:[[0,[0,3.0,6.2],[0,1.65,-.2],34,[0,2.9,5.5],[0,1.65,-.2]],[1.5,[4.4,2.5,2.3],[0,1.6,-.25],34,[4.1,2.4,2.0],[0,1.6,-.2]]],
 count:[[0,[0,3.1,15.4],[0,1.45,.6],32,[0,3.0,14.6],[0,1.45,.6]],[2.3,[0,4.5,10.6],[0,1.2,.3],34,[0,4.3,10.0],[0,1.2,.3]]],
 predict:[[0,[3.4,2.6,4.6],[1.0,1.5,-.1],34,[2.8,2.5,4.4],[1.0,1.5,-.1]],[1.7,[0,3.2,17.4],[0,1.9,0],34,[0,3.2,17.0],[0,1.9,0]]],
 result:[[0,[0,3.2,17.4],[0,1.9,0],34,[0,3.2,16.9],[0,1.9,0]]],
 max:[[0,[0,3.2,16.9],[0,1.9,0],34,[0,3.2,16.9],[0,1.9,0]]],
 median:[[0,[0,3.2,15.6],[0,1.6,0],34,[0,3.2,15.0],[0,1.6,0]]],
 safe:[[0,[-.5,2.7,4.6],[-.75,1.62,-.7],34,[-.6,2.6,4.0],[-.75,1.62,-.7]],[2.2,[0,2.4,5.0],[0,1.72,-.8],34,[0,2.35,4.5],[0,1.72,-.8]]],
 sick:[[0,[.5,2.9,6.4],[0,1.7,-.2],36,[.1,2.7,5.6],[0,1.7,-.2]]],
 end:[[0,[0,2.9,7.0],[0,1.72,0],36,[0,2.7,6.2],[0,1.72,0]],[1.75,[0,2.6,6.2],[0,1.35,1.0],30,[0,2.4,5.4],[0,1.35,1.0]]],
 cite:[[0,[0,2.9,7],[0,1.7,0],36,[0,2.9,6.8],[0,1.7,0]]],
 outro:[[0,[0,2.8,7],[0,1.72,0],36,[0,2.7,6.3],[0,1.72,0]]],
};
camera.far=900;
const PARTY=new Set(['hook','ask','sick','end','outro','cite']),STAT=new Set(['result','max','median']);
const SHOTS={};for(const id in CUTS){const c=CUTS[id][0];SHOTS[id]=[v(c[1]),v(c[2]),v(c[4]),v(c[5]),STAT.has(id)||id==='predict'?'mint':'sky',c[3]]}
const pop=(u,a,d=.25)=>back((u-a)/d),op=(u,a)=>eout((u-a)/.1);
const setBar=(b,h)=>{b.visible=h>0.001;b.scale.y=Math.max(.001,h)};
const germsOn=(list,u,t)=>{gs.forEach((g,i)=>{const p=list[i];g.visible=!!p;if(p){g.position.set(p[0],p[1]+.05*Math.abs(Math.sin(t*6+i)),p[2]);g.rotation.z=.12*Math.sin(t*5+i*2);g.scale.setScalar(Math.max(.001,1.6*(p[3]??1)))}})};

function update(id,u,t,s){
 const L={};const cs=CUTS[id];let ci=0;cs.forEach((c,k)=>{if(u>=c[0])ci=k});const c=cs[ci],end=ci+1<cs.length?cs[ci+1][0]:s.len;
 const p=eout((u-c[0])/Math.max(.01,end-c[0]));camera.position.lerpVectors(v(c[1]),v(c[4]),p);const look=V(0,0,0).lerpVectors(v(c[2]),v(c[5]),p);camera.fov=c[3];
 const isP=PARTY.has(id)||(id==='study'&&ci===0)||(id==='safe'&&ci===0),isS=STAT.has(id)||(id==='predict'&&ci===1);
 party.visible=isP;st.visible=isS;lab.visible=!isP&&!isS;scene.fog.near=isS?500:22;scene.fog.far=isS?900:50;
 drops.forEach(d=>d.o.visible=false);gs.forEach(g=>g.visible=false);rim.intensity=0;
 const aim=()=>{camera.lookAt(look);camera.updateProjectionMatrix();camera.updateMatrixWorld()};aim();
 if(isP){
  kid.reset();fr.forEach(P=>P.reset());slice.visible=false;cake.visible=true;
  let off=-1,wind=0,lit=0; // off>0: 消えてからの秒
  const T0=0.35,bl=(u0,w0)=>{const inh=eio((u0)/.3)*(1-eio((u0-.3)/.12)),out=eio((u0-.3)/.12)*(1-eio((u0-1.35)/.3));kid.blow(inh,out);return out};
  balloons.forEach((b,i)=>b.position.x+=0);
  if(id==='hook'){const out=bl(u,0);wind=out;off=u-.75;scene.updateMatrixWorld();breath(mouthOf(kid),cake.localToWorld(V(0,.52,.15)),u-.32,.95,.5,.019);
   fr.forEach((P,i)=>{P.arms.forEach((a,k)=>a.rotation.x=-1.1-.25*Math.sin(t*14+k*3.14));P.talk(t)});lit=1}
  else if(id==='study'){const out=bl(u,0);wind=out;off=u-.8;scene.updateMatrixWorld();breath(mouthOf(kid),cake.localToWorld(V(0,.5,.1)),u-.32,1.7,.5,.022);fr.forEach(P=>P.g.visible=false);lit=1;
   L.q=['何がつく？','y',cake.localToWorld(V(.1,-.05,.9)),op(u,1.0),60,pop(u,1.0)]}
  else off=id==='ask'?u+1.2:9;
  pc.forEach((g,i)=>{const o=off-.05*i;g.userData.set(t,off>5?9:o,wind,0,1)});
  const burn=lit?clamp(1-off/.15):0;fire.intensity=burn*(9+1.2*Math.sin(t*23));
  hemi.intensity=lerp(.62,.34,burn);sun.intensity=lerp(1.7,.75,burn);scene.environmentIntensity=lerp(.45,.25,burn);
  if(id==='ask'||id==='end'){const two=ci===1;if(!two){fr.forEach((P,i)=>{P.head.rotation.y=.5*Math.sin(t*3+i*2)*(i?-1:1);P.worry(.6);P.face('flat')});}
   else{cake.visible=false;slice.visible=true;const q=back((u-c[0])/.4);slice.position.set(0,TY+.02,lerp(.2,1.15,clamp(q,0,1.1)));slice.rotation.y=.35*Math.sin(t*1.2);slice.scale.setScalar(1.25);
    kid.g.visible=false;fr.forEach(P=>{P.face('flat');P.g.visible=false});
    if(id==='ask'){L.a=['食べる','teal',V(-.42,2.05,1.1),op(u,2.35),195,1.25*pop(u,2.35)];L.b=['食べない','',V(.42,2.05,1.1),op(u,2.6),195,1.25*pop(u,2.6)]}}}
  if(id==='safe'){fr[1].g.visible=false;kid.g.visible=false;const P=fr[0];slice.visible=true;cake.visible=true;slice.position.set(-1.05,TY+.02,.0);slice.scale.setScalar(.8);slice.rotation.y=-.5;P.g.rotation.y=.55;P.head.rotation.x=.25;P.worry(1);P.face('flat');
   L.q=['？','y',wpos(P.head).add(V(.45,.55,.1)),op(u,.6),0,1.3*pop(u,.6)]}
  if(id==='sick'){fr.forEach(P=>{P.worry(1);P.face('flat');P.head.rotation.y=.1*Math.sin(t*3)});kid.worry(1);kid.nose.visible=true;kid.face('flat');const k=Math.max(0,Math.sin(u*5.2))*(u<2.1?1:.25);kid.body.rotation.x=.16*k;kid.head.rotation.x=.16*k;if(k>.3)kid.face('o');kid.arms[1].rotation.set(-1.9,0,-.45);
   L.g=['コホ コホ','',wpos(kid.head).add(V(-.1,-.35,.9)),op(u,.35)*(u<2.1?1:0),0,pop(u,.35)];
   const x=u-2.8;L.x=['×','',cake.localToWorld(V(0,.42,.7)),op(x,0),0,2.6*pop(x,0)]}
  if(id==='outro')fr.forEach((P,i)=>{P.arms.forEach(a=>a.rotation.x=-2.7+.25*Math.sin(t*9+i))})}
 else if(isS){
  hemi.intensity=.7;sun.intensity=1.9;scene.environmentIntensity=.5;sun.target.position.set(0,0,0);
  const names=(a,b)=>{L.n=['吹かない','',V(-1.15,0,.5),1,190,1.15];L.b=['吹いた','',V(1.15,0,.5),1,190,1.15]};
  if(id==='predict'){const q=pop(u,1.72,.4);setBar(bN,.55*q);setBar(bB,.55*q);names();L.q=['＝','y',V(0,.75,.6),op(u,3.2),0,1.2*pop(u,3.2)];germsOn([[-1.15,.55*q,0,q*1.4],[1.15,.55*q,0,q*1.4]],u,t)}
  if(id==='result'){const a=183*S,k=back((u-1.95)/.55);const b=lerp(183,2889,Math.max(0,k))*S;setBar(bN,a);setBar(bB,b);names();
   L.a=['平均183個','',V(-1.15,a+.95,0),op(u,1.0),0,1.05*pop(u,1.0)];L.c=['平均2,889個','y',V(1.15,b*.55,.45),op(u,2.25),0,1.1*pop(u,2.25)];
   const l=[[-1.15,a,.1,1.3]];for(let i=0;i<6;i++)l.push([1.15+((i%3)-1)*.42,b+(i>5?.26:0),((i/3|0)-.5)*.3,1.1*pop(u,2.0+.06*i)]);germsOn(l,u,t)}
  if(id==='max'){const k=Math.pow(clamp((u-3.15)/.75),2),a=183*S,top=lerp(2889,37450,k)*S;setBar(bN,a);setBar(bB,top);names();
   const d=eio((u-3.7)/1.0);// 棒を追って上へ、最後に全体が見えるまで引く
   camera.position.set(0,lerp(3.2,26,d),lerp(16.9,200,d));look.set(0,lerp(1.9,18.5,d),0);aim();
   if(u<3.15){bB.scale.x=bB.scale.z=1;bB.position.x=1.15;L.c=['平均2,889個','y',V(1.15,1.65,.6),1,0,1.1];L.n[3]=L.b[3]=1}else{L.n[3]=L.b[3]=0;
    L.cc=['平均2,889個','y',V(lerp(-1.15,-16,eio((u-3.7)/1.0)),2889*S,0),op(u,3.4),-50,pop(u,3.4)];L.m=['37,450個','y',V(-13,top-4,0),op(u,4.7),0,1.35*pop(u,4.7)];
    bB.scale.x=bB.scale.z=lerp(1,9,d);bB.position.x=lerp(1.15,10,d)}
   if(u>=3.15){bN.visible=false;bM.visible=true;const bh=lerp(183,2889,eout((u-3.15)/.4))*S;bM.scale.set(lerp(1,9,d),bh,lerp(1,9,d));bM.position.x=lerp(-1.15,-16,d)}else bM.visible=false;
   if(u<3.15){const l=[[-1.15,a,.1,1.3]];for(let i=0;i<6;i++)l.push([1.15+((i%3)-1)*.42,3+(i>5?.26:0),((i/3|0)-.5)*.3,1.1]);germsOn(l,u,t)}}
  else{bB.scale.x=bB.scale.z=1;bB.position.x=1.15;bM.visible=false}
  if(id==='median'){const M=2.2/600,q=pop(u,.3,.4),k=back((u-2.58)/.4);const a=150*M*q,b=lerp(150*q,600,Math.max(0,k))*M;setBar(bN,a);setBar(bB,b);names();
   L.a=['真ん中 150個','',V(-1.15,a+.95,0),op(u,1.7),0,pop(u,1.7)];L.c=['真ん中 600個','y',V(1.15,b*.5,.45),op(u,2.8),0,pop(u,2.8)];
   const l=[[-1.15,a,.1,1.3]];for(let i=0;i<4;i++)l.push([1.15+(i-1.5)*.32,b,.1,1.1*pop(u,2.6+.07*i)]);germsOn(l,u,t)}}
 else{
  hemi.intensity=.62;sun.intensity=1.8;scene.environmentIntensity=.45;
  [f1,f2].forEach(f=>f.reset());fk.reset();sub.reset();sci.reset();f1.g.visible=f2.g.visible=false;sub.g.visible=sci.g.visible=false;row.visible=false;pizza.visible=false;paper.visible=false;steam.forEach(x=>x.visible=false);lights.intensity=0;
  const put=(off,w,dx,dz,dl)=>fk.c.forEach((c,i)=>c.userData.set(t,dl?off-dl(c):off,w,dx,dz));put(9,0,0,1);
  if(id==='study'){fk.g.visible=false;paper.visible=true;paper.position.set(0,1.6,1.2);paper.scale.setScalar(.8*back((u-c[0])/.3));paper.rotation.set(0,.16*Math.sin(t*1.3),0);L.y=['2017年','red',V(.4,1.15,1.4),op(u,3.9),0,1.2*pop(u,3.9)]}
  if(id==='cake'){const a=eout(u/.4);fk.foam.scale.setScalar(Math.max(.01,back(u/.35)));const d1=eio((u-1.25)/.35);fk.foil.visible=u>1.25;fk.foil.position.y=lerp(1.5,.31,d1);const d2=eio((u-1.7)/.4);fk.cream.visible=u>1.7;fk.cream.position.y=lerp(1.6,.32,d2);fk.cream.scale.set(1,1+.5*Math.sin(clamp((u-2.1)/.25)*3.14),1);
   fk.g.rotation.y=.25*u;fk.c.forEach((g,i)=>{const at=3.2+.07*i;g.visible=u>at;g.scale.set(1,Math.max(.01,back((u-at)/.2)),1)});
   L.f=['発泡スチロール','',V(0,1.1,1.1),op(u,.15)*(u<1.6?1:0),0,pop(u,.15)];L.c=['本物のクリーム','y',V(0,1.95,.25),op(u,1.75)*(u<3.15?1:0),0,pop(u,1.75)];}
  else fk.g.rotation.y=0;
  if(id==='pizza'){sub.g.visible=true;pizza.visible=true;const q=eio(u/.5),near=Math.max(0,Math.sin(u*3.3-1.2)),near2=ci?0:near;sub.arms[0].rotation.set(-1.75-.35*near2,0,.55);sub.arms[1].rotation.set(-1.75-.35*near2,0,-.55);pizza.scale.setScalar(.95);pizza.position.set(0,lerp(1.22,1.44,near2),-.52-.02*near2);pizza.rotation.set(-.35,Math.PI*0,Math.PI);
   pizza.position.y-=0;if(near2>.7)sub.face('o');else sub.talk(t*.5);sub.eyes.forEach(e=>e.scale.y=near2>.7?.4:1);fk.g.visible=ci===1;if(ci===1)pizza.position.set(0,1.35,-.5);
   steam.forEach((x,i)=>{const o=(t*.7+i/3)%1;x.visible=true;x.position.set(.12*(i-1)+.03*Math.sin(t*4+i),pizza.position.y+.25+.5*o,-.42);x.scale.setScalar(1.2*Math.sin(o*3.14)+.01)});}
  if(id==='blow'){sub.g.visible=true;const B=2.05,inh=eio((u-.9)/.7)*(1-eio((u-B)/.15)),out=eio((u-B)/.15)*(1-eio((u-3.5)/.3));sub.blow(inh,out);const dl=g=>(g.position.z+.6)*.75+.05*g.position.x;put(u-B-.3,out,0,1,dl);scene.updateMatrixWorld();breath(mouthOf(sub),fk.g.localToWorld(V(0,.42,.25)),u-B,1.35,.62,.02);
   const burn=clamp(1-(u-B-.3)/1.2);lights.intensity=7*burn*(1+.12*Math.sin(t*22));hemi.intensity=lerp(.62,.4,burn);sun.intensity=lerp(1.8,1.0,burn)}
  if(id==='count'){if(ci===0){fk.g.visible=false;row.visible=true;rowD.forEach((P,i)=>{P.reset();P.arms[1].rotation.x=-2.7*back((u-.15-.05*i)/.25)});
    }
   else{fk.g.visible=false;f1.g.visible=f2.g.visible=true;L.a=['吹いた','y',V(-.9,.55,1.3),op(u,2.45),0,1.15*pop(u,2.45)];L.b=['吹かない','',V(.9,.55,1.3),op(u,3.3),0,1.15*pop(u,3.3)];
    for(const k of [-1,1])L['q'+k]=['？','teal',V(k*.9,1.95,.3),op(u,4.2),0,1.5*pop(u,4.2)]}}
  if(id==='predict'){fk.g.visible=false;f2.g.visible=true;scene.updateMatrixWorld();breath(V(1.0,2.0,-1.0),V(1,1.35,.4),u-.1,1.3,.6,.02);}
  if(id==='safe'){sci.g.visible=true;fk.c.forEach(c=>c.visible=false);sci.talk(t);sci.arms[1].rotation.set(-.7+.2*Math.sin(t*5),0,.3);sci.head.rotation.y=.12*Math.sin(t*2);
   L.w=['著者（取材での話）','',wpos(sci.head).add(V(0,.57,0)),op(u,2.35),-45,.95*pop(u,2.35)]}
 }
 return L;
}
const bM=mk(-3.6,0xffdf94);bM.visible=false;
return {SHOTS,update};
}
