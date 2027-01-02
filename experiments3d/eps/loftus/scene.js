// Loftus & Palmer (1974) 実験2 — 見る人にも事故を見せて「激突」と聞き、最後に巻き戻す（ガラスは最初から割れていない）
// 事故は acc(τ) の1つの関数だけで動かす。冒頭も、映写の画面も、巻き戻しも同じ映像になる
export default function(K){
const {THREE,scene,camera,renderer,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person,sun}=K;
const PI=Math.PI;
// ---------- 道路と町 ----------
const road=new THREE.Group();scene.add(road);
const flat=(w,d,c,x,y,z)=>{const m=mesh(new THREE.PlaneGeometry(w,d),mat(c,{roughness:.95}),V(x,y,z),road);m.rotation.x=-PI/2;m.castShadow=false;return m};
flat(60,5.2,0x6c7480,0,0.01,0);flat(60,2.6,0xcfc8ba,0,0.012,-3.9);flat(60,2.6,0xcfc8ba,0,0.012,3.9);
for(let i=-9;i<=9;i++)flat(0.9,0.13,0xf5f1e6,i*1.9,0.02,0);
const winM=mat(0x6d8298,{roughness:.35});
function bld(x,w,h,c,r){const g=new THREE.Group();g.position.set(x,0,-7.2);road.add(g);rbox(w,h,3,0.08,mat(c),V(0,h/2,0),g);rbox(w+.2,.22,3.2,.05,mat(r),V(0,h+.1,0),g);
 const n=Math.floor(w/1.1);for(let j=0;j<Math.floor(h/1.4);j++)for(let i=0;i<n;i++)rbox(.55,.75,.06,.03,winM,V((i-(n-1)/2)*1.05,1+j*1.4,1.52),g)}
bld(-7.4,4.2,4.6,0xd9b99b,0x8c5a46);bld(-2.7,4.4,6.2,0xb9c4cf,0x5b6b7d);bld(2.1,4.4,5.0,0xe2cfae,0x8c5a46);bld(6.8,4.2,6.6,0xc7b7a6,0x6b705c);
const trunk=mat(0x7a5236),leaf=mat(0x6a994e,{roughness:.8});
for(const x of [-4.6,-0.2,4.4]){mesh(new THREE.CylinderGeometry(.09,.13,1.3,12),trunk,V(x,.65,-4.3),road);mesh(new THREE.SphereGeometry(.68,24,16),leaf,V(x,1.75,-4.3),road)}
// ---------- 車（+x 向き）----------
const glassM=new THREE.MeshStandardMaterial({color:0xaedcf2,roughness:.08,metalness:.35,envMapIntensity:1.6});
const lampM=mat(0xfff6cf,{emissive:0xffedaa,emissiveIntensity:.35,roughness:.2}),tireM=mat(0x23252e,{roughness:.8}),hubM=mat(0xd6dbe0,{metalness:.5,roughness:.3}),bumpM=mat(0xbfc5cc,{metalness:.5,roughness:.35});
function car(c){const g=new THREE.Group();road.add(g);const b=new THREE.Group();g.add(b);const m=mat(c,{roughness:.3});
 rbox(2.3,.46,1.12,.16,m,V(0,.52,0),b);
 // 客室: ガラスの塊に、屋根と柱をかぶせる
 const sh=new THREE.Shape();sh.moveTo(-.85,0);sh.lineTo(-.6,.5);sh.lineTo(.22,.5);sh.lineTo(.62,0);sh.closePath();
 const cab=new THREE.ExtrudeGeometry(sh,{depth:.92,bevelEnabled:false});cab.translate(0,0,-.46);mesh(cab,glassM,V(0,.72,0),b);
 rbox(.92,.08,.98,.035,m,V(-.19,1.235,0),b);
 for(const z of [-.46,.46]){for(const [p,q] of [[V(.62,.74,z),V(.22,1.22,z)],[V(-.85,.74,z),V(-.6,1.22,z)],[V(-.16,.74,z),V(-.16,1.22,z)]])limb(p,q,.035,m,b);
 }
 for(const z of [-.36,.36]){const h=mesh(new THREE.SphereGeometry(.13,24,16),lampM,V(1.12,.58,z),b);h.scale.set(.45,1,1);rbox(.05,.12,.22,.02,mat(0xc8323c),V(-1.14,.58,z),b)}
 const bump=rbox(.13,.15,1.16,.05,bumpM,V(1.16,.34,0),b);rbox(.13,.15,1.16,.05,bumpM,V(-1.16,.34,0),b);
 const wh=[];for(const x of [-.72,.72])for(const z of [-.53,.53]){const w=new THREE.Group();w.position.set(x,.27,z);g.add(w);
  const t=mesh(new THREE.CylinderGeometry(.27,.27,.2,28),tireM,V(0,0,0),w);t.rotation.x=PI/2;const h=mesh(new THREE.CylinderGeometry(.15,.15,.215,6),hubM,V(0,0,0),w);h.rotation.x=PI/2;wh.push(w)}
 return {g,b,wh,bump}}
const c1=car(0xf2b632),c2=car(0x3f7fbf);
const puffM=[...Array(9)].map(()=>mat(0xf3f0ea,{transparent:true,opacity:0,roughness:1}));
const puffs=puffM.map(m=>{const p=mesh(new THREE.SphereGeometry(.3,20,14),m,V(0,0,0),road);p.castShadow=false;return p});
const HIT=1.75,rnd=i=>{const s=Math.sin(i*127.1+3)*43758.5;return s-Math.floor(s)};
function acc(t){const d=t-HIT; // 0=衝突
 const after=d>0,k=after?1-Math.exp(-d*5):0;
 const gap=after?1.13+.24*k:1.13+2.1*-d*(1-.2*-d);
 c1.g.position.set(-gap,0,.2);c2.g.position.set(gap,0,-.2);
 c1.g.rotation.y=.2*k;c2.g.rotation.y=PI+.24*k;
 const dip=after?-.10*Math.exp(-d*5)*Math.cos(d*17):-.035*clamp((d+.7)/.6);
 c1.b.rotation.z=dip;c2.b.rotation.z=dip;const hop=after?.09*Math.abs(Math.sin(d*11))*Math.exp(-d*6):0;c1.b.position.y=c2.b.position.y=hop;
 for(const c of [c1,c2])c.wh.forEach(w=>w.rotation.z=gap/.27);
 puffs.forEach((p,i)=>{const a=i/9*PI*2,e=after?eout(d/.9):0;p.visible=after&&d<1.25;p.position.set(Math.cos(a)*(.2+.75*e*(.7+.6*rnd(i))),.22+.35*e*rnd(i+20),Math.sin(a)*(.3+1.0*e));p.scale.setScalar(.35+1.1*e*(.7+.5*rnd(i+9)));puffM[i].opacity=.8*clamp(1.15-d/1.05)*clamp(d/.04)});
 return d>0?Math.exp(-d*7)*Math.sin(d*70):0}
// ---------- 映写の画面（事故をその場で描いて貼る）----------
const RT=new THREE.WebGLRenderTarget(960,720,{type:THREE.HalfFloatType,samples:4});
const rc=new THREE.PerspectiveCamera(30,4/3,.05,100);rc.position.set(1.8,3.0,10.4);rc.lookAt(.0,.85,0);
const skyC=new THREE.Color(0xdde9f7);
const film=new THREE.MeshBasicMaterial({map:RT.texture,fog:false});
const scr=new THREE.Group();scene.add(scr);
rbox(4.5,3.42,.12,.06,mat(0x2b2d42),V(0,0,-.08),scr);const scrP=mesh(new THREE.PlaneGeometry(4.24,3.18),film,V(0,0,0),scr);scrP.castShadow=scrP.receiveShadow=false;
for(const x of [-1.6,1.6])limb(V(x,-1.7,-.1),V(x,-2.6,-.1),.06,mat(0x2b2d42),scr);
// ---------- 学生 50人×2 ----------
const crowd=new THREE.Group();scene.add(crowd);
const N=100,im=(g,c)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.55}),N);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;crowd.add(m);for(let i=0;i<N;i++)m.setColorAt(i,new THREE.Color(c));return m};
const bodyI=im(new THREE.CapsuleGeometry(.12,.2,6,14),0x9aa5b1),headI=im(new THREE.SphereGeometry(.125,20,14),0xffdcbf),armI=im(new THREE.CapsuleGeometry(.038,.24,4,8),0x9aa5b1);
// 手を挙げる人（はしに寄らないように散らす。番号 = 行×5+列）
const yA=[27,3,41,14,20,33,8,46,17,39,1,24,30,12,48,36],yB=[22,6,43,19,35,10,29];const D=new THREE.Object3D(),cG=new THREE.Color(0x9aa5b1),cY=new THREE.Color(0xe63946),cc=new THREE.Color();
// split: 0=1かたまり 1=2組, up(i,g): 手を挙げる量
function people(split,up,t){for(let i=0;i<N;i++){const g=i<50?0:1,j=i%50,cx=j%5,r=Math.floor(j/5),s=g?1:-1;
 const x=s*(.21+.32*split)+(g?cx:cx-4)*.4,z=(r-4.5)*.44,u=up(j,g);const hop=.16*Math.sin(PI*clamp(u))*(u<1?1:0),y=hop+.10*clamp(u);
 D.rotation.set(0,0,0);D.scale.setScalar(1);D.position.set(x,.23+y,z);D.updateMatrix();bodyI.setMatrixAt(i,D.matrix);
 D.position.set(x+.01*Math.sin(t*1.7+i),.55+y,z);D.updateMatrix();headI.setMatrixAt(i,D.matrix);
 const a=clamp(u);D.position.set(x+.15,lerp(.24,.56,a)+y,z);D.rotation.z=lerp(.12,-.12,a);D.updateMatrix();armI.setMatrixAt(i,D.matrix);
 cc.copy(cG).lerp(cY,a);bodyI.setColorAt(i,cc);armI.setColorAt(i,cc)}
 for(const m of [bodyI,headI,armI]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
// ---------- 質問の紙 ----------
const PY=2.45;
const paper=new THREE.Group();scene.add(paper);paper.position.y=PY;
rbox(3.0,3.5,.1,.06,mat(0xfffdf6),V(0,0,0),paper);const lineM=mat(0xb9bfca),inkM=mat(0x2b2d42);
rbox(1.9,.09,.03,.01,inkM,V(-.2,1.3,.06),paper);for(const y of [1.02,.8])rbox(2.3,.06,.03,.01,lineM,V(0,y,.06),paper);
for(const y of [.1,-.95]){rbox(.66,.66,.05,.05,inkM,V(-.75,y,.05),paper);rbox(.53,.53,.06,.03,mat(0xffffff),V(-.75,y,.06),paper)}
const pen=new THREE.Group();scene.add(pen);{const m=mat(0xf2a516);limb(V(0,.32,0),V(0,1.7,0),.09,m,pen);const t=mesh(new THREE.ConeGeometry(.09,.26,20),mat(0xf3d9b1),V(0,.13,0),pen);t.rotation.x=PI;const l=mesh(new THREE.ConeGeometry(.035,.09,14),inkM,V(0,.045,0),pen);l.rotation.x=PI;mesh(new THREE.SphereGeometry(.1,18,12),mat(0xe07a7a),V(0,1.78,0),pen);pen.rotation.set(.45,0,-.55)}
// ---------- 記憶（頭の上のふきだしの中の映像）----------
const mind=new THREE.Group();scene.add(mind);
const S1=person({shirt:0x2a9d8f,pants:0x3d405b,hair:0x5a3a22,seated:false,pos:V(0,-.55,0),rotY:-PI/2+PI});S1.g.rotation.y=PI/2;mind.add(S1.g);
const cloud=new THREE.Group();cloud.position.set(0,3.35,-.2);mind.add(cloud);
const wM=mat(0xffffff,{roughness:.9});for(let i=0;i<14;i++){const a=i/14*PI*2;const q=mesh(new THREE.SphereGeometry(.42,24,16),wM,V(Math.cos(a)*1.45,Math.sin(a)*1.0,-.3),cloud);q.scale.z=.4}
const inner=mesh(new THREE.CircleGeometry(1,64),film,V(0,0,.05),cloud);inner.scale.set(1.55,1.16,1);inner.castShadow=inner.receiveShadow=false;
{const uv=inner.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,lerp(.12,.88,uv.getX(i)),lerp(.06,.86,uv.getY(i)))}
for(const [x,y,r] of [[.42,-1.42,.15],[.3,-1.72,.1]])mesh(new THREE.SphereGeometry(r,20,14),wM,V(x,y,.1),cloud);
const shM=new THREE.MeshStandardMaterial({color:0xd8f3ff,roughness:.05,metalness:.3,emissive:0x9adcf5,emissiveIntensity:.35,side:THREE.DoubleSide});
const shards=[...Array(22)].map((_,i)=>{const s=new THREE.Shape();const r=.07+.09*rnd(i+40);s.moveTo(0,r);s.lineTo(r*.9,-r*.5*rnd(i+3));s.lineTo(-r*.5,-r);s.closePath();
 const m=mesh(new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),shM,V(0,0,0),cloud);m.userData={a:rnd(i)*PI*2,r:.25+.8*rnd(i+60),s:rnd(i+80)*6};return m});
// 〇（割れていない所を示す）
const ringM=new THREE.MeshBasicMaterial({color:0xe63946,fog:false,depthTest:false});
const rings=[0,1].map(()=>{const r=mesh(new THREE.TorusGeometry(.5,.035,12,64),ringM,V(0,0,0));r.castShadow=r.receiveShadow=false;r.renderOrder=9;return r});

const GRP={road,scr,crowd,paper,pen,mind};
const show=(...a)=>{for(const k in GRP)GRP[k].visible=a.includes(k)};
function filmAt(t){const ff=[scene.fog.near,scene.fog.far];scene.fog.near=18;scene.fog.far=48;const keep=[...Object.values(GRP),...rings].map(g=>[g,g.visible]);show('road');rings.forEach(r=>r.visible=false);acc(t);
 const bg=scene.background.clone(),fc=scene.fog.color.clone(),sp=sun.intensity;scene.background.copy(skyC);scene.fog.color.copy(skyC);sun.intensity=2.2;
 renderer.setRenderTarget(RT);renderer.render(scene,rc);renderer.setRenderTarget(null);
 scene.background.copy(bg);scene.fog.color.copy(fc);sun.intensity=sp;[scene.fog.near,scene.fog.far]=ff;keep.forEach(([g,v])=>g.visible=v)}
const A0=V(2.8,4.6,17.4),AL=V(0,1.3,0),A1=V(2.4,4.1,15.9);
const cC=[V(0,11.4,12.0),V(0,.72,0),V(0,11.1,11.7),V(0,.72,0)],pC=[V(.5,2.7,14.8),V(0,2.35,0),V(.3,2.7,14.0),V(0,2.35,0),'lav',34];
const SHOTS={
 hook:[A0,AL,A1,AL,'sky',30],ask:pC,
 exp:[V(0,6.4,12.6),V(0,2.7,-1),V(0,6.0,11.9),V(0,2.7,-1),'dark',34],
 words:[...cC,'cream',34],week:[...cC,'cream',34],predict:[...cC,'sky',34],result:[...cC,'rose',34],none:[...cC,'rose',34],
 why:[V(.6,3.0,13.4),V(0,2.75,0),V(.3,3.0,12.8),V(0,2.75,0),'lav',34],
 twist:[A1,AL,A1,AL,'sky',30],reveal:[A1,AL,V(1.3,3.4,11),V(0,1.15,0),'sky',30],end:pC,
};
const px=(x,y)=>V(x/540-1,1-y/960,.5).unproject(camera); // 画面の位置（px）でラベルを置く
const on=(u,a)=>[eout((u-a)/.18),0,back((u-a)/.3)];
const HEND=3.472; // hook の長さ（巻き戻しはここから）
function ask(u,t){show('paper','pen');paper.rotation.set(0,-.06,0);pen.position.set(-.35+.25*Math.sin(t*2.1),PY-.35+.52*Math.sin(t*2.6),.35);
 return {y:['はい','',V(.45,PY+.1,.15),1,0,1.5],n:['いいえ','',V(.55,PY-.95,.15),1,0,1.5]}}
function update(id,u,t,s){
 let L={};const len=s.len;const far=['hook','twist','reveal'].includes(id);scene.fog.near=far?18:14;scene.fog.far=far?48:40;rings.forEach(r=>r.visible=false);
 const gl=(k=1)=>({a:['「激突」50人','red',px(290,600),k,0,1.05],b:['「ぶつかった」50人','teal',px(790,600),k,0,1.05]});
 if(id==='hook'){show('road');const q=acc(u);camera.position.y+=.09*q;camera.position.x+=.05*q}
 if(id==='ask'||id==='end')L=ask(u,t);
 if(id==='exp'){show('scr','crowd');scr.position.set(0,2.75,-3.6);people(0,()=>0,t);filmAt((u*1.0)%HEND)}
 if(id==='words'){show('crowd');people(eio((u-.2)/.7),()=>0,t);
  L.a=['「激突」したとき','red',px(290,680),...on(u,1.45)];L.b=['「ぶつかった」とき','teal',px(790,680),...on(u,3.55)];
  L.c=['50人','',px(290,600),...on(u,.75)];L.d=['50人','',px(790,600),...on(u,2.5)]}
 if(id==='week'||id==='predict'){show('crowd');people(1,()=>0,t);L=gl();}
 if(id==='result'||id==='none'){show('crowd');
  const st=(g,k)=>id==='none'?1:clamp((u-(g?2.95:5.3)-k*(g?.07:.045))/.3);
  people(1,(j,g)=>{const k=(g?yB:yA).indexOf(j);return k<0?0:st(g,k)},t);L=gl();
  const N1=id==='none'?9:u;L.p=['「見た」16人','y',px(290,690),...on(N1,5.75)];L.r=['「見た」7人','y',px(790,690),...on(N1,4.0)];L.p[5]*=1.25;L.r[5]*=1.25}
 if(id==='why'){show('mind');filmAt(lerp(HIT+.75,HIT+1.6,u/len));cloud.scale.setScalar(1+.015*Math.sin(t*2));S1.head.rotation.x=.05*Math.sin(t*1.3);
  const k=eio((u-.5)/1.0),g=clamp((u-1.45)/.5);
  shards.forEach((m,i)=>{const e=back((u-1.45-i*.02)/.4),q=m.userData;m.visible=u>1.45+i*.02;m.position.set(Math.cos(q.a)*q.r*1.15*e,Math.sin(q.a)*q.r*.8*e-.1,.3);m.rotation.set(q.s+t*.3,q.s*2,q.s*3);m.scale.setScalar(Math.max(.01,e))});
  L.w=['「激突」','red',V(lerp(2.2,.0,k),lerp(1.2,3.3,k),.5),eout((u-.2)/.2)*(1-g),0,1.5*(1-.4*g)];
  L.g=['割れたガラス？','',V(0,2.2,.9),...on(u,1.75)];L.g[5]*=1.15}
 if(id==='twist'){show('road');
  if(u<2.5){L=ask(u,t);camera.position.set(.4,2.7,14.4);camera.lookAt(0,2.35,0);camera.fov=34;camera.updateProjectionMatrix();camera.updateMatrixWorld();
   L.g=['「激突」したとき…','red',V(0,PY+1.12,.2),...on(u,1.25)];L.g[5]*=1.2}
  else{const k=clamp((u-2.5)/(len-2.6));acc(lerp(HEND,0.35,eio(k)));L.r=['◀◀ 巻き戻し','',px(540,620),1,0,1.4]}}
 if(id==='reveal'){show('road');acc(HIT-.1+u*.6); // 衝突の前から後までをスローでもう一度
  // 正面のガラスに 〇
  [c1,c2].forEach((c,i)=>{const r=rings[i],k=back((u-.75-.2*i)/.3);r.visible=u>.75+.2*i;r.position.copy(c.g.localToWorld(V(.38,1.0,0)));r.quaternion.copy(camera.quaternion);r.scale.setScalar(Math.max(.01,k)*1.05)});}
 if(id==='cite'||id==='outro')ask(0,0);
 return L}
return {SHOTS,update};
}
