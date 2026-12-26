// Simons, Franconeri & Reimer (2000) — 写真の中の色さがし。その裏で、壁と服の色も動画の間じゅう変わりつづける（最後に種明かし）
export default function(K){
const {THREE,scene,camera,renderer,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,person}=K;
const PI=Math.PI,W=1080,H=1920;
// ---------- 色（OKLCH で明るさをそろえて色相だけ回す）----------
function oklch(L,C,h){const a=C*Math.cos(h*PI/180),b=C*Math.sin(h*PI/180);
 const l=(L+0.3963377774*a+0.2158037573*b)**3,m=(L-0.1055613458*a-0.0638541728*b)**3,s=(L-0.0894841775*a-1.291485548*b)**3;
 return new THREE.Color().setRGB(clamp(4.0767416621*l-3.3077115913*m+0.2309699292*s),clamp(-1.2684380046*l+2.6097574011*m-0.3413193965*s),clamp(-0.0041960863*l-0.7034186147*m+1.707614701*s),THREE.LinearSRGBColorSpace)}
const wallAt=k=>oklch(0.86,0.085,lerp(215,365,k));   // 水色 → ピンク
const shirtAt=k=>oklch(0.62,0.14,lerp(155,50,k));    // 緑 → オレンジ
const PHOTO0=1,PHOTO_LEN=12;                         // 写真の変化は論文と同じ12秒
let T_END=null;                                      // 壁と服の変化が終わる時刻（reveal の頭）

// ---------- 写真の中の町（別シーンを2回だけ描き、論文と同じくゆっくり溶かして重ねる）----------
const PW=1080,PH=810;
function makePhotos(){
 const s2=new THREE.Scene();s2.background=new THREE.Color(0xbfe0f2);s2.environment=scene.environment;s2.environmentIntensity=0.5;
 s2.add(new THREE.HemisphereLight(0xffffff,0xcfd8b0,0.9));const L=new THREE.DirectionalLight(0xffffff,2.3);L.position.set(-4,7,6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);
 Object.assign(L.shadow.camera,{left:-8,right:8,top:8,bottom:-8});L.shadow.bias=-0.0005;L.shadow.normalBias=0.03;s2.add(L);
 const g=new THREE.Group();s2.add(g);const M=c=>mat(c,{roughness:.7});
 const pl=(w,h,c,x,y,z)=>{const o=mesh(new THREE.PlaneGeometry(w,h),M(c),V(x,y,z),g);o.rotation.x=-PI/2;return o};
 pl(60,60,0x93bd6a,0,0,0);pl(60,1.7,0x8b8f98,0,0.01,2.6);for(let i=-5;i<6;i++)pl(0.7,0.09,0xffffff,i*1.5,0.02,2.6);pl(0.8,2,0xdccfb4,0.1,0.015,0.9);
 for(const [x,z,r] of [[-7,-9,3],[-1,-11,4],[6,-10,3.4]])mesh(new THREE.SphereGeometry(r,32,20),M(0x7fae62),V(x,-0.6,z),g);
 rbox(3,1.9,2.2,0.05,M(0xf6ecd8),V(0.1,0.95,-1.3),g);
 const roofM=mat(0xffffff,{roughness:.75});
 const sh=new THREE.Shape();sh.moveTo(-1.85,0);sh.lineTo(1.85,0);sh.lineTo(1.2,1.15);sh.lineTo(-1.2,1.15);
 mesh(new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false}),roofM,V(0.1,1.88,-2.6),g);
 rbox(0.35,0.8,0.35,0.03,M(0xa9684f),V(1.0,3.1,-1.6),g);
 rbox(0.6,1.15,0.08,0.03,M(0x3f7f8c),V(0.1,0.58,-0.18),g);mesh(new THREE.SphereGeometry(0.04,12,10),M(0xe9c46a),V(0.3,0.58,-0.12),g);
 for(const x of [-0.85,1.05]){rbox(0.68,0.68,0.06,0.02,M(0xffffff),V(x,1.1,-0.19),g);rbox(0.54,0.54,0.06,0.02,mat(0x6fa3c4,{roughness:.2}),V(x,1.1,-0.17),g);rbox(0.76,0.16,0.2,0.03,M(0xc9705c),V(x,0.7,-0.1),g)}
 const tree=(x,z,k,c)=>{mesh(new THREE.CylinderGeometry(0.1*k,0.14*k,1.3*k,12),M(0x7a5236),V(x,0.65*k,z),g);mesh(new THREE.SphereGeometry(0.75*k,24,18),M(c),V(x,1.85*k,z),g);mesh(new THREE.SphereGeometry(0.5*k,20,14),M(c),V(x+0.42*k,2.2*k,z+0.1),g)};
 tree(-2.9,-1.3,1.15,0x4f9153);tree(3.0,-1.9,1.35,0x5f9d4c);
 for(let i=0;i<7;i++)rbox(0.12,0.6,0.06,0.02,M(0xffffff),V(-3.9+i*0.36,0.3,0.9),g);rbox(2.4,0.08,0.05,0.02,M(0xffffff),V(-2.85,0.4,0.87),g);
 // 車・ポスト・ベンチ・気球
 const car=new THREE.Group();car.position.set(-1.7,0,2.5);g.add(car);rbox(1.7,0.42,0.8,0.12,M(0xe3b23c),V(0,0.42,0),car);rbox(0.95,0.4,0.7,0.12,M(0xe3b23c),V(-0.05,0.76,0),car);rbox(0.8,0.26,0.72,0.04,mat(0x33475b,{roughness:.2}),V(-0.05,0.77,0),car);
 for(const x of [-0.52,0.52]){const w=mesh(new THREE.CylinderGeometry(0.2,0.2,0.84,20),M(0x26262c),V(x,0.2,0),car);w.rotation.x=PI/2}
 rbox(0.34,0.5,0.3,0.06,M(0xcf3f3f),V(1.6,0.85,0.95),g);rbox(0.1,0.65,0.1,0.02,M(0x8d8d92),V(1.6,0.32,0.95),g);
 rbox(1.1,0.08,0.35,0.02,M(0x4c78a8),V(2.9,0.42,0.7),g);rbox(1.1,0.35,0.06,0.02,M(0x4c78a8),V(2.9,0.68,0.54),g);for(const x of [2.5,3.3])rbox(0.07,0.42,0.3,0.02,M(0x44474f),V(x,0.21,0.7),g);
 mesh(new THREE.SphereGeometry(0.55,28,20),M(0xe88fa8),V(-2.6,4.5,-4),g);rbox(0.24,0.2,0.24,0.03,M(0x8a6238),V(-2.6,3.7,-4),g);
 const c2=new THREE.PerspectiveCamera(34,PW/PH,0.1,60);c2.position.set(0.5,2.9,10.4);c2.lookAt(0,1.75,0);
 return [oklch(0.68,0.15,50),oklch(0.55,0.15,305)].map(col=>{roofM.color.copy(col);
  renderer.setViewport(0,H-PH,PW,PH);renderer.setScissor(0,H-PH,PW,PH);renderer.setScissorTest(true);renderer.render(s2,c2);
  const c=document.createElement('canvas');c.width=PW;c.height=PH;c.getContext('2d').drawImage(renderer.domElement,0,0,PW,PH,0,0,PW,PH);
  renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);return c});
}
const [imgA,imgB]=makePhotos();
const pc=document.createElement('canvas');pc.width=PW;pc.height=PH;const px=pc.getContext('2d');
const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const photoT=tex(pc);
function photo(k){px.globalAlpha=1;px.drawImage(imgA,0,0);px.globalAlpha=clamp(k);px.drawImage(imgB,0,0);photoT.needsUpdate=true}

// ---------- 部屋 ----------
const room=new THREE.Group();scene.add(room);
const floor=mesh(new THREE.PlaneGeometry(40,40),mat(0xc8a67e,{roughness:.8}),V(0,0.006,18),room);floor.rotation.x=-PI/2;floor.castShadow=false; // 奥の端が壁の足元
const flat=(c)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,fog:false});
const wallM=flat(0xffffff);const wall=new THREE.Mesh(new THREE.PlaneGeometry(60,30),wallM);wall.position.set(0,10,-2.02);room.add(wall);
rbox(60,0.24,0.08,0.02,mat(0xffffff),V(0,0.12,-1.96),room);
const side=new THREE.Group();room.add(side);{const w=new THREE.Mesh(new THREE.PlaneGeometry(60,30),wallM);w.position.set(4.5,10,0);w.rotation.y=-PI/2;side.add(w);rbox(0.08,0.24,60,0.02,mat(0xffffff),V(4.46,0.12,0),side);
 const w2=w.clone();w2.position.set(0,10,6);w2.rotation.y=PI;side.add(w2);rbox(60,0.24,0.08,0.02,mat(0xffffff),V(0,0.12,5.96),side)} // 横顔の場面だけの壁
// 画面（写真）
const scr=new THREE.Group();scr.position.set(0,2.95,-1.6);room.add(scr);
rbox(3.0,2.3,0.12,0.05,mat(0x2b2d36,{roughness:.4}),V(0,0,0),scr);
const pic=new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.1),new THREE.MeshBasicMaterial({map:photoT,toneMapped:false,fog:false}));pic.position.z=0.07;scr.add(pic);
// 植木と棚
const pot=new THREE.Group();pot.position.set(-1.65,0,-1.1);room.add(pot);mesh(new THREE.CylinderGeometry(0.26,0.2,0.42,24),mat(0xf2efe8),V(0,0.21,0),pot);
for(let i=0;i<9;i++){const a=i*0.7,l=mesh(new THREE.SphereGeometry(0.2,16,12),mat(0x5b8f5a),V(0.2*Math.cos(a),0.75+0.07*(i%4),0.2*Math.sin(a)),pot);l.scale.set(0.45,1.5,0.45);l.rotation.set(0.5*Math.sin(a),0,-0.5*Math.cos(a))}
// 参加者（うしろ姿で画面を見る）
const P=person({shirt:0x123456,pants:0x4a4f63,hair:0x4a3020,pos:V(0.55,0,0.75),rotY:-PI/2});
const shirtMs=new Set();P.g.traverse(o=>{if(o.material&&o.material.color&&o.material.color.getHex()===0x123456)shirtMs.add(o.material)});
rbox(0.75,0.6,0.7,0.08,mat(0xe9e4da),V(0.55,0.35,0.8),room);
const browM=mat(0x3a2a1a);P.brows=[-0.12,0.12].map(z=>{const b=mesh(new THREE.CapsuleGeometry(0.014,0.075,4,8),browM,V(-0.312,0.15,z),P.head);b.rotation.x=PI/2;return b});
const mouth=mesh(new THREE.SphereGeometry(0.05,20,12),mat(0x8c3b3b),V(-0.325,-0.14,0),P.head);mouth.scale.set(0.3,0.25,1);
// 棒グラフ
const BH=1.75; // 100% の高さ
const bars=new THREE.Group();scene.add(bars);
const bar=(x,c)=>{const g=new THREE.Group();g.position.set(x,0,0);bars.add(g);rbox(0.95,BH,0.6,0.04,mat(0xffffff,{transparent:true,opacity:.45}),V(0,BH/2,-0.05),g).castShadow=false;const m=rbox(0.97,1,0.66,0.02,mat(c),V(0,0.5,0),g);return h=>{m.visible=h>0.01;m.scale.y=Math.max(h,0.01);m.position.y=m.scale.y/2}};
const bSlow=bar(-0.75,0xf4c430),bFast=bar(0.75,0x3d405b);
// 種明かし: 最初と今の画面をそのまま並べる
const cmp=new THREE.Group();scene.add(cmp);cmp.visible=false;
const CW=1080,CH=1400,CY=500; // 切り出す範囲（見出しと字幕は画像に入らない）
const panels=[-1,1].map(s=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;const t=tex(c);const g=new THREE.Group();g.position.set(0.47*s,-0.07,0);cmp.add(g);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(0.91,0.88*CH/CW+0.03),flat(0xffffff));f.position.z=-0.01;g.add(f);
 g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.88,0.88*CH/CW),new THREE.MeshBasicMaterial({map:t,toneMapped:false,fog:false})));return {c,t,g}});

const HC=[V(0,2.95,7.6),V(0,2.88,-1.6)];
const SHOTS={
 hook:[HC[0],HC[1],V(0,2.95,7.45),V(0,2.89,-1.6),'sky',34],
 study:[V(0,2.95,7.45),V(0,2.89,-1.6),V(0,2.95,7.3),V(0,2.9,-1.6),'sky',34],
 rule:[V(0,2.95,7.3),V(0,2.9,-1.6),V(0,2.95,7.15),V(0,2.91,-1.6),'sky',34],
 predict:[V(-2.9,2.45,-1.9),V(0.5,1.95,0.75),V(-2.6,2.4,-1.7),V(0.5,1.95,0.75),'sky',38],
 result:[V(0,1.3,8.6),V(0,0.8,0),V(0,1.3,8.3),V(0,0.8,0),'sky',32],
 contrast:[V(0,1.3,8.3),V(0,0.8,0),V(0,1.3,8.1),V(0,0.8,0),'sky',32],
 why:[V(1.7,3.1,6.6),V(0.15,2.85,-0.8),V(1.3,3.1,6.4),V(0.1,2.85,-0.8),'sky',36],
 answer:[V(0,3.2,6.4),V(0,3.2,-1.6),V(0,3.25,6.0),V(0,3.25,-1.6),'sky',34],
 twist:[V(0,2.95,7.1),V(0,2.9,-1.6),HC[0],HC[1],'sky',34],
 reveal:[V(0,0,6.6),V(0,0,0),V(0,0,6.5),V(0,0,0),'dark',30],
 end:[V(0,0,6.5),V(0,0,0),V(0,0,6.4),V(0,0,0),'dark',30],
};
function paint(k){const c=wallAt(k);wallM.color.copy(c);scene.background=c;scene.fog.color.copy(c);const s=shirtAt(k);shirtMs.forEach(m=>m.color.copy(s))}
function roomOn(on){room.visible=on;P.g.visible=on}
let shot=false;
function capture(){ // 最初の1コマと、種明かし直前の1コマを、同じカメラで描いて切り出す
 const st=[camera.position.clone(),camera.quaternion.clone(),camera.fov,K.hemi.intensity,K.sun.intensity,K.rim.intensity,scene.environmentIntensity,scene.background,scene.fog.color.clone()];
 roomOn(true);bars.visible=cmp.visible=false;K.hemi.intensity=.8;K.sun.intensity=2.2;K.rim.intensity=0;scene.environmentIntensity=.55;
 camera.position.copy(HC[0]);camera.fov=34;camera.lookAt(HC[1]);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 panels.forEach((p,i)=>{paint(i);photo(i);renderer.render(scene,camera);p.c.getContext('2d').drawImage(renderer.domElement,(W-CW)/2,CY,CW,CH,0,0,CW,CH);p.t.needsUpdate=true});
 camera.position.copy(st[0]);camera.quaternion.copy(st[1]);camera.fov=st[2];camera.updateProjectionMatrix();camera.updateMatrixWorld();
 K.hemi.intensity=st[3];K.sun.intensity=st[4];K.rim.intensity=st[5];scene.environmentIntensity=st[6];scene.background=st[7];scene.fog.color.copy(st[8]);shot=true}

function update(id,u,t,s){
 const L={},len=s.len;const last=['reveal','end','cite','outro'].includes(id);
 cmp.visible=false;bars.visible=false;roomOn(true);scr.visible=true;side.visible=id==='predict';
 P.head.rotation.set(0,0,0);P.pose(0,0.5,1.0);P.pose(1,0.5,1.0);P.brows.forEach(b=>b.position.y=0.15);
 if(!last)paint(clamp(t/T_END));
 photo((t-PHOTO0)/PHOTO_LEN);
 if(['hook','study','rule'].includes(id)){
  const left=Math.ceil(clamp(PHOTO0+PHOTO_LEN-t,0,PHOTO_LEN));
  L['n'+left]=[left>0?`残り ${left}秒`:'終了',left>3?'':'red',V(-0.75,1.02,-1.5),eout((t-0.6)/0.3),0,1.25];
  P.head.rotation.y=0.18*Math.sin(t*0.9);P.head.rotation.z=-0.08}
 if(id==='predict'){scr.visible=false;P.head.rotation.y=0.12*Math.sin(u*2.2);if(u>1.7){P.head.rotation.z=0.12*Math.sin((u-1.7)*7)*Math.exp(-(u-1.7));P.brows.forEach(b=>b.position.y=0.18)}}
 if(id==='result'||id==='contrast'){scr.visible=false;pot.visible=false;P.g.visible=false;bars.visible=true;stool.visible=false;
  const a=id==='result'?eio((u-3.3)/0.8):1,b=id==='contrast'?eio((u-1.0)/0.6):0;bSlow(BH*0.31*a);bFast(BH*0.92*b);
  L.a=['12秒かけて\nゆっくり','',V(-0.75,-0.42,0.35),1,0,1.1];L.b=['一瞬で\n変える','',V(0.75,-0.42,0.35),id==='contrast'?eout(u/0.2):0,0,1.1];
  L.p=['31%','y',V(-0.75,BH*0.31+0.22,0.35),id==='result'?eout((u-3.6)/0.2):1,0,(id==='result'?back((u-3.6)/0.3):1)*1.6];
  if(id==='contrast')L.q=['92%','y',V(0.75,BH*0.92-0.25,0.35),eout((u-1.4)/0.2),0,back((u-1.4)/0.3)*1.6]}
 else{pot.visible=true;stool.visible=true}
 if(id==='answer'){P.g.visible=false;stool.visible=false;const w=u-2.2;photo(w<0?1:w<1.5?0:eio((w-1.5)/0.4));
  L.a=['ここ','y',V(0.1,3.72,-1.5),eout(w/0.2),0,back(w/0.3)*1.2]}
 if(last){if(!shot)capture();roomOn(false);cmp.visible=true;
  const a=id==='reveal'?back((u-0.9)/0.35):1,b=id==='reveal'?back((u-1.78)/0.35):1;
  panels[0].g.scale.setScalar(Math.max(a,0.001));panels[1].g.scale.setScalar(Math.max(b,0.001));
  if(id==='reveal'||id==='end'){L.a=['最初','',V(-0.47,0.6,0),clamp(a),0,1.2];L.b=['今','',V(0.47,0.6,0),clamp(b),0,1.2]}}
 return L;
}
const stool=room.children[room.children.length-1];
return {SHOTS,update,init(SC){T_END=SC.find(s=>s.id==='reveal').start}};
}
