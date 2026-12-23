// Wilson et al. (2014) "Just think" Study 10: 15 min alone with your thoughts, or press a key for a shock
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const boltPts=[[0.1,1],[-0.55,-0.12],[-0.05,-0.12],[-0.2,-1],[0.55,0.2],[0.05,0.2],[0.4,1]];
// ---------- lightning bolt sign (black rim + yellow face, readable without colour)
function bolt(size,parent){const g=new THREE.Group();(parent||scene).add(g);
 const sh=k=>{const s=new THREE.Shape();boltPts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*size*k,y*size*k));s.closePath();return s};
 const rim=mesh(new THREE.ExtrudeGeometry(sh(1),{depth:size*0.16,bevelEnabled:true,bevelSize:size*0.13,bevelThickness:size*0.02,bevelSegments:2}),mat(0x111111),V(0,0,-size*0.2),g);
 const face=mesh(new THREE.ExtrudeGeometry(sh(1),{depth:size*0.2,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0xffd400,emissive:0xffb800,emissiveIntensity:.7}),V(0,0,-size*0.12),g);
 rim.castShadow=face.castShadow=false;return g}
// ---------- the sparsely furnished room
const room=new THREE.Group();scene.add(room);
const wallM=mat(0xe9edf2,{roughness:.9}),deskM=mat(0xd9a066),legM=mat(0x3d405b),chairM=mat(0x8d99ae);
const wallN=rbox(5.4,3.4,0.1,0.02,wallM,V(-0.6,1.7,-1.75),room),wallE=rbox(0.1,3.4,3.6,0.02,wallM,V(2.1,1.7,0),room);
const wallW=rbox(0.1,3.4,8,0.02,wallM,V(-3.2,1.7,0),room);
const desk=new THREE.Group();room.add(desk);
rbox(0.86,0.07,1.7,0.03,deskM,V(-0.88,0.93,0),desk);
for(const x of [-1.24,-0.52])for(const z of [-0.78,0.78])rbox(0.06,0.9,0.06,0.02,legM,V(x,0.45,z),desk);
// computer
const pc=new THREE.Group();pc.position.set(-1.08,0.965,-0.42);pc.rotation.y=-0.35;desk.add(pc);
rbox(0.2,0.03,0.3,0.015,legM,V(0,0.015,0),pc);rbox(0.04,0.2,0.05,0.015,legM,V(-0.02,0.1,0),pc);
rbox(0.05,0.42,0.66,0.02,mat(0x22223b),V(0,0.38,0),pc);
const scrM=new THREE.MeshStandardMaterial({color:0x27406b,emissive:0x4a7ac0,emissiveIntensity:.5});
const scrP=mesh(new THREE.PlaneGeometry(0.6,0.36),scrM,V(0.027,0.38,0),pc);scrP.rotation.y=Math.PI/2;
// numeric keypad; the shock key is "5" (as in the paper)
const KEY=V(-0.66,1.045,0.33);
const pad=new THREE.Group();pad.position.set(KEY.x,0.965,KEY.z);desk.add(pad);
rbox(0.46,0.04,0.36,0.015,mat(0x2b2d42,{roughness:.4}),V(0.05,0.02,0),pad);
const flat=(m,tex,w,h,y,parent)=>{const p=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.5}),V(0,y,0),parent);p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,-1),V(-1,0,0),V(0,1,0)));p.castShadow=false;return p};
const keyM=new THREE.MeshStandardMaterial({color:0xffd400,emissive:0xffb000,emissiveIntensity:.2,roughness:.4});
let key5=null;
[['7','8','9'],['4','5','6'],['1','2','3'],['0','.','']].forEach((r,i)=>r.forEach((n,j)=>{if(!n)return;
 const g=new THREE.Group();g.position.set((i-1)*0.105,0.055,(1-j)*0.105);pad.add(g);const five=n==='5';
 rbox(0.09,0.05,0.09,0.012,five?keyM:mat(0xf1f3f5),V(0,0,0),g);
 flat(null,canvasTex(128,128,c=>{c.fillStyle='#111';
  if(five){c.translate(64,64);c.beginPath();boltPts.forEach(([x,y],q)=>c[q?'lineTo':'moveTo'](x*50,-y*50));c.closePath();c.fill()}
  else{c.font='900 76px JP, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,64,68)}}),0.08,0.08,0.0262,g);
 if(five)key5=g}));
// chair + student
const chair=new THREE.Group();room.add(chair);
rbox(0.6,0.08,0.6,0.04,chairM,V(0.05,0.66,0),chair);rbox(0.08,0.75,0.6,0.04,chairM,V(0.4,1.05,0),chair);limb(V(0.05,0.62,0),V(0.05,0.08,0),0.05,legM,chair);mesh(new THREE.CylinderGeometry(0.28,0.3,0.05,32),legM,V(0.05,0.03,0),chair);
const P=person({parent:room,pos:V(0,0,0),shirt:0x2a9d8f,pants:0x3d405b,hair:0x2b2118});
// hands sit a little below the sleeve end so the wrist joint stays clean in close-ups; pointing finger on the key hand
for(const A of P.arms){const h=A.hand.children[0];h.position.y=-0.125;h.scale.set(0.92,0.85,0.88)}
limb(V(-0.02,-0.18,0),V(-0.02,-0.31,0),0.026,mat(0xffdcbf,{roughness:.6}),P.arms[0].hand);
const L1=0.48,L2=0.42;
// finger points straight down onto p
function reach(p){const dx=-(p.x+0.02-0.02),dy=-(p.y+0.31-1.38),d=Math.min(L1+L2-0.01,Math.hypot(dx,dy));
 const e=Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));const a=Math.atan2(dx,dy)-Math.atan2(L2*Math.sin(e),L1+L2*Math.cos(e));P.pose(0,a,e);P.arms[0].hand.rotation.z=a+e}
const rest=()=>{P.arms[0].hand.rotation.z=0;P.pose(0,0.45,0.85);P.pose(1,0.45,0.85)};
// electrodes on the ankle nearest the camera, wire to a small stimulator box
const ANK=V(-0.466,0.24,0.15);
const elM=mat(0x111111),padM=mat(0xf8f9fa);
const el=new THREE.Group();room.add(el);
for(const y of [0.2,0.32]){const r=mesh(new THREE.CylinderGeometry(0.112,0.112,0.045,32),padM,V(-0.466,y,0.15),el);
 const s=mesh(new THREE.CylinderGeometry(0.035,0.035,0.03,20),mat(0xb8bec6,{metalness:.7,roughness:.3}),V(-0.466,y,0.268),el);s.rotation.x=Math.PI/2;
 const c=new THREE.CatmullRomCurve3([V(-0.466,y,0.28),V(-0.36,y-0.06,0.42),V(-0.15,0.05,0.5),V(0.1,0.03,0.62),V(0.3,0.12,0.62)]);
 mesh(new THREE.TubeGeometry(c,40,0.011,8),y<0.3?mat(0xc1121f):elM,null,el)}
rbox(0.3,0.2,0.24,0.03,mat(0x4a4e69),V(0.42,0.11,0.62),el);
// zap at the ankle
const zap=new THREE.Group();zap.position.copy(ANK).add(V(0,0,0.14));room.add(zap);
const zb=[bolt(0.17,zap),bolt(0.13,zap),bolt(0.12,zap)];zb[0].position.set(-0.22,0.12,0);zb[1].position.set(0.2,0.16,0);zb[2].position.set(-0.17,-0.12,0.05);
const zl=new THREE.PointLight(0xffd000,0,2.4);zap.add(zl);
// ---------- 5 dollar note (plain drawing, not a real design)
const noteT=canvasTex(640,280,(c,w,h)=>{c.fillStyle='#cfe8cf';c.fillRect(0,0,w,h);c.strokeStyle='#2f6b45';c.lineWidth=14;c.strokeRect(20,20,w-40,h-40);c.fillStyle='#2f6b45';c.font='900 150px JP, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('5ドル',w/2,h/2+4)});
const note=new THREE.Group();scene.add(note);
rbox(0.98,0.43,0.012,0.005,mat(0xcfe8cf),V(0,0,0),note);
const nf=mesh(new THREE.PlaneGeometry(0.96,0.42),new THREE.MeshStandardMaterial({map:noteT,roughness:.7}),V(0,0,0.008),note);nf.castShadow=false;
// ---------- people grids: 18 men / 24 women who said they would pay to avoid it
const crowd=new THREE.Group();scene.add(crowd);
function grid(n,cols,x0,col){const f=[];for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols;const p=new THREE.Group();p.position.set(x0+(c-(cols-1)/2)*0.42,0,(r-2.5)*0.56);crowd.add(p);
  const m=mat(col),sk=mat(0xffdcbf);mesh(new THREE.CapsuleGeometry(0.12,0.16,6,14),m,V(0,0.2,0),p);mesh(new THREE.SphereGeometry(0.11,24,16),sk,V(0,0.5,0),p);
  const b=bolt(0.15,p);b.position.set(0,0.82,0.02);b.rotation.x=-0.45;f.push({p,b})}return f}
const GM=grid(18,3,-0.98,0x457b9d),GW=grid(24,4,0.62,0x8a6fb0);
const shuffle=n=>[...Array(n).keys()].sort((a,b)=>(Math.sin(a*12.9898+1)*43758%1)-(Math.sin(b*12.9898+1)*43758%1));
const oM=shuffle(18),oW=shuffle(24);
const setBolts=(G,ord,u,at,n,step)=>G.forEach((f,i)=>{const j=ord.indexOf(i);const q=j<n?back((u-at-j*step)/0.3):0;f.b.visible=q>0.01;f.b.scale.setScalar(Math.max(0.01,q));f.p.position.y=j<n?0.06*eout((u-at-j*step)/0.3):0});
// ---------- enjoyment ruler (counter)
const ruler=new THREE.Group();ruler.position.set(0,1.05,0);scene.add(ruler);
rbox(2.3,0.16,0.3,0.06,mat(0xffffff),V(0,0,0),ruler);
for(let i=0;i<9;i++)rbox(0.03,i%4===0?0.34:0.22,0.32,0.01,legM,V(-1.04+i*0.26,0.02,0),ruler);
const mark=new THREE.Group();ruler.add(mark);
const mk=mesh(new THREE.ConeGeometry(0.12,0.24,32),mat(0x0f7a70),V(0,0.3,0),mark);mk.rotation.x=Math.PI;
mesh(new THREE.SphereGeometry(0.15,32,24),mat(0x0f7a70),V(0,0.5,0),mark);
const BG={night:new THREE.Color(0x1d2547)};
const SHOTS={
 hook:[V(-4.3,2.5,5.4),V(-0.4,1.36,0.1),V(-3.8,2.3,4.7),V(-0.4,1.38,0.1),'dark',38],
 hook2:[V(-2.2,2.0,2.0),V(-0.62,1.2,0.3),V(-2.0,1.85,1.75),V(-0.62,1.18,0.3),'dark',38],
 title:[V(-4.4,4.0,5.8),V(-0.45,1.1,0),V(-4.1,3.7,5.4),V(-0.45,1.1,0),'cream',38],
 try:[V(-1.9,1.0,3.3),V(-0.35,0.5,0.2),V(-1.6,0.9,2.9),V(-0.35,0.47,0.2),'sky',38],
 pay:[V(-4.2,2.4,5.0),V(-0.4,1.42,0),V(-3.9,2.3,4.7),V(-0.4,1.42,0),'mint',38],
 alone:[V(-4.2,2.8,5.6),V(-0.4,1.36,0),V(-3.9,2.6,5.1),V(-0.4,1.36,0),'cream',38],
 button:[V(-0.05,2.15,0.95),V(-0.64,1.06,0.3),V(-0.15,2.0,0.85),V(-0.64,1.05,0.31),'lav',42],
 predict:[V(0.35,2.35,0.3),V(-0.75,1.1,0.2),V(0.1,2.15,0.33),V(-0.64,1.05,0.3),'lav',46],
 result:[V(0,8.0,8.4),V(0,0.1,-0.12),V(0,7.6,7.9),V(0,0.1,-0.12),'rose',38],
 interp:[V(-4.2,2.4,5.2),V(-0.4,1.36,0.1),V(-3.8,2.2,4.8),V(-0.4,1.38,0.1),'gray',38],
 counter:[V(0.4,2.0,7.6),V(0,1.2,0),V(0.2,1.9,7.2),V(0,1.2,0),'lav',38],
 end:[V(0.2,2.35,0.9),V(-0.62,1.08,0.33),V(-0.05,2.1,0.7),V(-0.64,1.06,0.33),'night',40],
 cite:[V(-4.4,4.0,5.8),V(-0.45,1.1,0),V(-4.1,3.7,5.4),V(-0.45,1.1,0),'cream',38],
};
const scr=(x,y)=>V(x,y,0.5).unproject(camera);
const UP=V(KEY.x,KEY.y+0.16,KEY.z),HOV=V(KEY.x,KEY.y+0.05,KEY.z),DOWN=V(KEY.x,KEY.y+0.012,KEY.z);
let cur=new THREE.Vector3();
function press(u,at){ // hand at rest height -> hover -> press at `at` -> back up
 if(u<at-0.25)cur.lerpVectors(UP,HOV,eio((u-at+1.6)/1.2));else if(u<at)cur.lerpVectors(HOV,DOWN,eio((u-at+0.25)/0.25));else cur.lerpVectors(DOWN,UP,eio((u-at-0.6)/0.6));
 reach(cur);const d=clamp((u-at+0.1)/0.1)*(1-clamp((u-at-0.65)/0.15));key5.position.y=0.055-0.016*d;return d}
function shock(u,at,dur=0.8){const k=u-at;if(k<0||k>dur)return false;zap.visible=true;const f=Math.sin(k*46)>-0.35?1:0.35;zl.intensity=7*f;zb.forEach((b,i)=>{b.scale.setScalar(back(k/0.18)*(1+0.12*Math.sin(k*50+i*2)));b.rotation.z=0.25*Math.sin(k*37+i)});
 const j=0.018*Math.sin(k*70)*(1-k/dur);P.g.position.set(j,0.02*Math.exp(-k*5),0);P.head.rotation.z=-0.16*Math.exp(-k*3);return true}
function update(id,u,t,s){
 const L={};const inRoom=!['result','counter'].includes(id);
 room.visible=inRoom;crowd.visible=id==='result';ruler.visible=id==='counter';note.visible=id==='pay';
 P.g.visible=chair.visible=!['predict','button','end'].includes(id);el.visible=!['predict','button','end','title','cite','outro','alone'].includes(id)||id==='alone';
 desk.visible=!['try','pay'].includes(id);wallE.visible=!['predict','end','button'].includes(id);wallW.visible=['predict','button','end'].includes(id);
 P.g.position.set(0,0,0);P.head.rotation.set(0,0.12*Math.sin(t*0.7),0);rest();zap.visible=false;zl.intensity=0;key5.position.y=0.055;keyM.emissiveIntensity=0.25+0.2*Math.sin(t*4);
 const tag=(k,txt,cls,w,at,o={})=>{const end=o.end??1e9;L[k]=[txt,cls,w,eout((u-at)/0.25)*(1-clamp((u-end)/0.2)),o.dy||0,(o.sc||1)*back((u-at)/0.35),!!o.bub]};
 const headTop=()=>{scene.updateMatrixWorld(true);return wpos(P.head).add(V(-0.72,0.3,0.1))};
 if(id==='hook'){
  const at=4.7;if(u<3.0){reach(UP);P.head.rotation.x=0.06*Math.sin(u*1.4)}else press(u,at);
  shock(u,at,1.5);
  tag('d','…','',headTop(),0.5,{bub:true,end:3.1})}
 if(id==='hook2'){cur.copy(HOV);cur.y+=-0.01+0.012*Math.sin(u*9)*(1-clamp((u-2.6)/0.4));reach(cur);keyM.emissiveIntensity=0.6+0.4*Math.sin(t*6);
  tag('a','これを押すと電気','y',V(KEY.x-0.3,KEY.y-0.12,KEY.z+0.05),2.3,{sc:1.2})}
 if(id==='title')tag('t','Wilson et al. (2014)','',scr(0,-0.3),0.3);
 if(id==='try'){shock(u,2.0,1.3);
  tag('a','足首に電極','teal',V(-0.45,0.62,0.3),0.5,{sc:1.15});tag('b','弱いけれど、不快な電気','y',scr(0,-0.54),2.5,{sc:1.15})}
 if(id==='pay'){const q=back(u/0.5),gv=eio((u-4.1)/0.6);
  P.pose(0,1.0+0.25*gv,0.75-0.35*gv);P.pose(1,1.0+0.25*gv,0.75-0.35*gv);P.arms[0].a.rotation.y=-0.35;P.arms[1].a.rotation.y=0.35;
  scene.updateMatrixWorld(true);const h=wpos(P.arms[0].hand).add(wpos(P.arms[1].hand)).multiplyScalar(.5);
  note.position.copy(h).add(V(-0.12,0.3,0));note.scale.setScalar(Math.max(0.01,q*0.85));note.rotation.set(0,-0.8,0.03*Math.sin(t*2));
  if(u>3.1)P.head.rotation.z=0.12*Math.abs(Math.sin((u-3.1)*4))*(1-clamp((u-4.4)/0.4));
  tag('b','払う！','',headTop(),4.15,{bub:true});
  tag('c','55人中42人','y',scr(0,-0.24),4.15,{sc:1.5})}
 if(id==='alone'){
  const sec=Math.max(0,Math.round(900-900*eio((u-0.7)/5.6)));const mm=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  L['m'+mm]=['残り '+mm,'y',scr(0,-0.3),eout((u-0.7)/0.25),0,1.5];
  P.head.rotation.x=0.08*Math.sin(u*1.1);
  tag('d','…','',headTop(),1.9,{bub:true,end:3.9});
  tag('a','× 席を立つ','',scr(-0.4,-0.56),4.1,{sc:1.2});tag('b','× 眠る','',scr(0.42,-0.56),5.25,{sc:1.2})}
 if(id==='button'){keyM.emissiveIntensity=0.5+0.4*Math.sin(t*5);
  tag('a','このボタン','',scr(0,0.36),0.75,{sc:1.1,end:1.9});tag('b','押すと 電気','y',scr(0,0.36),2.05,{sc:1.3,end:4.6});
  tag('c','〇 押す','',scr(-0.4,-0.56),3.9,{sc:1.15});tag('d','〇 押さない','',scr(0.4,-0.56),4.3,{sc:1.15})}
 if(id==='predict'){keyM.emissiveIntensity=0.5+0.4*Math.sin(t*5);
  tag('a','あなたの番','',scr(0,-0.56),0.1,{sc:1.5,end:1.8});tag('b','払ってでも避けたい','y',scr(0,-0.56),2.0,{sc:1.3})}
 if(id==='result'){setBolts(GM,oM,u,3.9,12,0.09);setBolts(GW,oW,u,6.3,6,0.12);
  tag('q','「払ってでも避けたい」と答えた42人','',scr(0,0.41),1.35,{sc:1.05});
  tag('m','男性 18人','',scr(-0.45,-0.56),3.25,{sc:1.1,end:4.1});tag('w','女性 24人','',scr(0.45,-0.56),5.5,{sc:1.1,end:6.5});
  tag('m2','男性 12/18人','y',scr(-0.45,-0.56),4.3,{sc:1.1});tag('w2','女性 6/24人','y',scr(0.45,-0.56),6.7,{sc:1.1})}
 if(id==='interp'){const at=3.9;if(u<2.3)reach(UP);else press(u,at);shock(u,at,1.4);
  tag('a','何もしない','',headTop(),1.15,{bub:true,end:2.3});tag('b','嫌でも、何かする','y',scr(0,-0.3),3.4,{sc:1.3})}
 if(id==='counter'){const q=eio((u-1.3)/1.2);mark.position.x=lerp(1.04,0,q);mark.position.y=0.04*Math.abs(Math.sin(t*3));mark.visible=u>1.0;
  tag('l','苦痛','',V(-1.0,0.75,0.2),0.3,{sc:1.15});tag('r','楽しい','',V(1.0,0.75,0.2),0.5,{sc:1.15});
  tag('m','考えごと','teal',V(mark.position.x*0.85,1.95,0),1.3,{sc:1.2});tag('n','楽しさは、まんなかくらい','y',scr(0,-0.56),2.7,{sc:1.2})}
 if(id==='end'){keyM.emissiveIntensity=0.9+0.6*Math.sin(t*4);tag('q','？','y',scr(0,-0.56),4.1,{sc:2})}
 return L;
}
return {SHOTS,update,BG};
}
