// Gneezy & Rustichini (2000) "A fine is a price": day-care late pick-ups + fine
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const ROOF=0xe76f51,WALL=0xffe8b0;
// ---------- house (front = +z)
function house(parent,wall=WALL,roofC=ROOF){
 const g=new THREE.Group();parent.add(g);
 const wm=mat(wall,{roughness:.7}),rm=mat(roofC,{roughness:.5});
 rbox(3.0,1.8,2.0,0.08,wm,V(0,0.9,0),g);
 const s=new THREE.Shape();s.moveTo(-1.75,0);s.lineTo(1.75,0);s.lineTo(0,1.05);s.lineTo(-1.75,0);
 const rg=new THREE.ExtrudeGeometry(s,{depth:2.3,bevelEnabled:true,bevelThickness:0.04,bevelSize:0.04,bevelSegments:2});rg.translate(0,0,-1.15);
 mesh(rg,rm,V(0,1.78,0),g);
 rbox(0.62,1.05,0.08,0.05,mat(0x8d5524,{roughness:.6}),V(0.75,0.53,1.0),g);
 mesh(new THREE.SphereGeometry(0.04,12,8),mat(0xffd166,{metalness:.5,roughness:.3}),V(0.55,0.55,1.06),g);
 rbox(0.8,0.6,0.06,0.05,mat(0xbde0fe,{roughness:.15}),V(-0.7,1.0,1.0),g);
 rbox(0.06,0.6,0.08,0.02,mat(0xffffff),V(-0.7,1.0,1.02),g);
 return {g,wm,rm};
}
// ---------- main day-care
const dc=new THREE.Group();scene.add(dc);
const H=house(dc);H.g.position.set(0,0,-1.2);
// toys in the yard
mesh(new THREE.SphereGeometry(0.16,24,16),mat(0xe63946,{roughness:.4}),V(-1.6,0.16,0.4),dc);
rbox(0.3,0.3,0.3,0.06,mat(0x2a9d8f),V(-1.25,0.15,0.9),dc);rbox(0.24,0.24,0.24,0.05,mat(0xffc300),V(-1.3,0.42,0.9),dc).rotation.y=0.5;
// clock on the gable
const clk=new THREE.Group();clk.position.set(0,2.28,0.0);dc.add(clk);
mesh(new THREE.CylinderGeometry(0.34,0.34,0.06,48),mat(0xffffff,{roughness:.4}),V(0,0,0),clk).rotation.x=Math.PI/2;
mesh(new THREE.TorusGeometry(0.34,0.035,12,48),mat(0x3d405b),V(0,0,0.02),clk);
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;rbox(0.03,i%3?0.04:0.08,0.02,0.01,mat(0x3d405b),V(Math.sin(a)*0.27,Math.cos(a)*0.27,0.035),clk).rotation.z=-a}
const hourH=new THREE.Group(),minH=new THREE.Group();hourH.position.z=0.05;minH.position.z=0.06;clk.add(hourH,minH);
rbox(0.045,0.17,0.02,0.015,mat(0x111111),V(0,0.07,0),hourH);rbox(0.03,0.25,0.02,0.012,mat(0xe63946),V(0,0.11,0),minH);
mesh(new THREE.SphereGeometry(0.03,12,8),mat(0x111111),V(0,0,0.075),clk);
function setClock(min){// minutes after 16:00
 minH.rotation.z=-(min/60)*Math.PI*2;hourH.rotation.z=-((4+min/60)/12)*Math.PI*2}
// people
const teacher=person({shirt:0xe76f51,pants:0x3d405b,hair:0x3b2a20,seated:false,parent:dc});
teacher.g.position.set(0.15,0,0.45);teacher.g.rotation.y=Math.PI/2-0.35;
const kid=person({shirt:0xffc300,pants:0x457b9d,hair:0x2b2018,seated:false,parent:dc});
kid.g.scale.setScalar(0.58);kid.g.position.set(-0.45,0,0.75);kid.g.rotation.y=Math.PI/2+0.25;
// backpack on the kid
rbox(0.4,0.5,0.25,0.08,mat(0x2a9d8f),V(0.32,1.25,0),kid.g);
const parentP=person({shirt:0x457b9d,pants:0x2b2d42,hair:0x1d1d1d,seated:false,parent:dc});
// ---------- ten day-cares
const ten=new THREE.Group();scene.add(ten);
const mini=[];const FINED=[0,2,3,5,7,8];
for(let r=0;r<2;r++)for(let c=0;c<5;c++){const i=r*5+c;
 const h=house(ten);h.g.scale.setScalar(0.26);h.g.position.set((c-2)*0.95,0,(r-0.5)*1.5);
 const sign=new THREE.Group();sign.position.set((c-2)*0.95,1.05,(r-0.5)*1.5+0.3);ten.add(sign);
 limb(V(0,-0.35,0),V(0,0,0),0.025,mat(0x555b66),sign);
 const cn=mesh(new THREE.CylinderGeometry(0.2,0.2,0.05,32),mat(0xffc300,{metalness:.4,roughness:.35}),V(0,0.12,0),sign);cn.rotation.x=Math.PI/2;
 mini.push({h,sign,fined:FINED.includes(i),base:new THREE.Color(WALL)})}
// ---------- coin
function coinTex(big,small){const cv=document.createElement('canvas');cv.width=cv.height=512;const cx=cv.getContext('2d');
 cx.fillStyle='#f2b705';cx.fillRect(0,0,512,512);cx.strokeStyle='#c98a00';cx.lineWidth=22;cx.beginPath();cx.arc(256,256,214,0,Math.PI*2);cx.stroke();
 cx.fillStyle='#7a4f00';cx.textAlign='center';cx.textBaseline='middle';cx.font='900 210px "JP", sans-serif';cx.fillText(big,256,236);
 cx.font='900 64px "JP", sans-serif';cx.fillText(small,256,380);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t}
const tex10=coinTex('10','シェケル');
const goldSide=mat(0xd99a00,{metalness:.5,roughness:.3});
function coin(parent,r=0.6){const g=new THREE.Group();parent.add(g);
 const faceM=new THREE.MeshStandardMaterial({map:tex10,metalness:.25,roughness:.4});
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.1,64),[goldSide,faceM,faceM]);m.castShadow=true;m.rotation.x=Math.PI/2;m.rotation.y=Math.PI/2;g.add(m);return g}
const cset=new THREE.Group();scene.add(cset);
const bigCoin=coin(cset,0.62);
// stack for "but" (higher fine)
const stackG=new THREE.Group();stackG.position.set(0.55,0,0);cset.add(stackG);
const stack=[];for(let i=0;i<18;i++){const m=mesh(new THREE.CylinderGeometry(0.34,0.34,0.075,40),mat(0xf2b705,{metalness:.45,roughness:.35}),V(Math.sin(i*1.7)*0.02,0.04+i*0.08,Math.cos(i*1.3)*0.02),stackG);stack.push(m)}
const lone=mesh(new THREE.CylinderGeometry(0.34,0.34,0.075,40),mat(0xf2b705,{metalness:.45,roughness:.35}),V(-0.55,0.04,0),cset);
const plate=rbox(2.4,0.06,1.4,0.03,mat(0xffffff,{roughness:.6}),V(0,-0.03,0),cset);
// ---------- graph (weekly late pick-ups, Table 1 means)
const TEST=[8.3,7.8,8.0,7.8,6.5,11.3,14.2,17.2,20.2,14.2,18.0,18.0,19.2,20.0,19.5,19.2,16.2,19.3,20.5,18.8];
const CTRL=[9.2,9.0,12.0,9.8,6.8,9.5,9.2,10.8,9.0,10.5,8.2,8.8,9.2,9.2,11.8,7.8,6.8,9.5,7.5,9.2];
const EXP=TEST.map((v,i)=>i<4?v:Math.max(2.5,8-0.45*(i-3)));
const gr=new THREE.Group();scene.add(gr);
const SP=0.12,X=w=>(w-10.5)*SP,UH=0.08,ZT=0.3,ZC=-0.35;
rbox(2.75,0.08,1.5,0.04,mat(0xffffff,{roughness:.6}),V(0,0.04,0),gr);
const stripM=new THREE.MeshStandardMaterial({color:0xe63946,transparent:true,opacity:.0,roughness:.8});
const strip=mesh(new THREE.BoxGeometry(SP*12,0.012,1.4),stripM,V((X(5)+X(16))/2,0.085,0),gr);strip.castShadow=false;
function post(x,c){const g=new THREE.Group();g.position.set(x,0.08,ZT+0.45);gr.add(g);rbox(0.03,1.95,0.03,0.015,mat(c),V(0,0.975,0),g);return g}
const post1=post((X(4)+X(5))/2,0xe63946),post2=post((X(16)+X(17))/2,0x3d405b);
function bars(z,c,o={}){return TEST.map((_,i)=>{const g=new THREE.Group();g.position.set(X(i+1),0.08,z);gr.add(g);
 const m=o.ghost?new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.35,roughness:.3,depthWrite:false}):mat(c,{roughness:.45});
 const b=rbox(0.09,1,0.22,0.03,m,V(0,0.5,0),g);if(o.ghost)b.castShadow=false;return g})}
const tB=bars(ZT,0xff8c42),cB=bars(ZC,0x9aa0a6),eB=bars(ZT+0.001,0x5aa9e6,{ghost:true});
function setBars(B,vals,f){B.forEach((g,i)=>{const k=f(i);g.visible=k>0.001;g.scale.y=Math.max(0.001,vals[i]*UH*k)})}
// ---------- heart -> price tag (why)
const wy=new THREE.Group();scene.add(wy);
const why1=person({shirt:0x457b9d,pants:0x2b2d42,hair:0x1d1d1d,seated:false,parent:wy});why1.g.rotation.y=Math.PI/2-0.25;why1.g.position.set(-0.55,0,0);
const heartS=new THREE.Shape();heartS.moveTo(0,-0.5);heartS.bezierCurveTo(-0.15,-0.32,-0.55,-0.1,-0.55,0.18);heartS.bezierCurveTo(-0.55,0.42,-0.3,0.55,-0.14,0.5);heartS.bezierCurveTo(-0.05,0.47,0,0.4,0,0.32);heartS.bezierCurveTo(0,0.4,0.05,0.47,0.14,0.5);heartS.bezierCurveTo(0.3,0.55,0.55,0.42,0.55,0.18);heartS.bezierCurveTo(0.55,-0.1,0.15,-0.32,0,-0.5);
const hg=new THREE.ExtrudeGeometry(heartS,{depth:0.16,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.05,bevelSegments:4,curveSegments:24});hg.center();
const heart=new THREE.Group();heart.position.set(0.75,2.2,0);wy.add(heart);mesh(hg,mat(0xff5d73,{roughness:.35}),V(0,0,0),heart);
const tagS=new THREE.Shape();tagS.moveTo(-0.55,-0.35);tagS.lineTo(0.35,-0.35);tagS.lineTo(0.65,0);tagS.lineTo(0.35,0.35);tagS.lineTo(-0.55,0.35);tagS.lineTo(-0.55,-0.35);
const hole=new THREE.Path();hole.absarc(0.38,0,0.08,0,Math.PI*2,true);tagS.holes.push(hole);
const tg=new THREE.ExtrudeGeometry(tagS,{depth:0.06,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.02,bevelSegments:2});tg.center();
const tag=new THREE.Group();tag.position.set(0.75,2.2,0);wy.add(tag);mesh(tg,mat(0xffc300,{roughness:.4,metalness:.2}),V(0,0,0),tag);
const tagFace=new THREE.Mesh(new THREE.PlaneGeometry(0.8,0.62),new THREE.MeshBasicMaterial({map:coinTex('10','シェケル'),transparent:true}));
// simple text on tag via canvas
{const cv=document.createElement('canvas');cv.width=512;cv.height=384;const cx=cv.getContext('2d');cx.fillStyle='#7a4f00';cx.textAlign='center';cx.textBaseline='middle';cx.font='900 190px "JP", sans-serif';cx.fillText('10',230,170);cx.font='900 60px "JP", sans-serif';cx.fillText('シェケル',230,320);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;tagFace.material.map=t}
tagFace.position.set(-0.1,0,0.06);tag.add(tagFace);
const string=limb(V(0,0,0),V(0,0.5,0),0.008,mat(0x555555),tag);string.position.set(0.32,0.25,0);string.rotation.z=-0.6;

const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0.6,2.3,4.6),V(0,2.3,0),V(-0.3,2.3,4.1),V(0,2.3,0),'dark',36],
 hook2:[V(-0.8,2.6,9.8),V(0.1,1.15,0),V(0.5,2.7,9.2),V(0.1,1.15,0),'dark',34],
 title:[V(3.4,2.5,10.2),V(0,1.6,-0.6),V(2.4,2.3,9.4),V(0,1.6,-0.6),'cream',34],
 setup:[V(0,7.4,11.6),V(0,0.9,0),V(0.8,6.6,11.0),V(0,0.9,0),'cream',36],
 wait:[V(1.8,2.0,7.4),V(-0.1,1.8,0),V(1.0,1.9,6.8),V(-0.1,1.8,0),'rose',36],
 fine:[V(-0.8,6.8,11.0),V(0,0.9,0),V(0,7.2,11.4),V(0,0.9,0),'cream',36],
 amount:[V(0,1.4,6.6),V(0,1.3,0),V(0,1.35,6.0),V(0,1.3,0),'mint',34],
 predict:[V(0,2.6,9.8),V(0,1.15,0),V(0,2.5,9.4),V(0,1.15,0),'sky',34],
 result:[V(0,2.5,9.4),V(0,1.15,0),V(0.2,2.5,9.2),V(0,1.15,0),'sky',34],
 ctrl:[V(2.6,3.2,9.0),V(0,1.05,0),V(2.2,3.0,8.8),V(0,1.05,0),'sky',34],
 remove:[V(0.8,2.5,9.2),V(0.2,1.15,0),V(0.2,2.5,9.4),V(0,1.15,0),'sky',34],
 why:[V(0.6,2.1,7.4),V(0.15,2.05,0),V(0.2,2.0,6.9),V(0.15,2.05,0),'rose',36],
 but:[V(0,1.8,6.4),V(0,1.0,0),V(0,2.0,6.8),V(0,1.0,0),'gray',34],
 end:[V(1.8,2.0,7.4),V(0.4,1.75,0),V(3.8,3.2,10.8),V(0.4,1.6,-0.4),'lav',34],
};
const DC=['hook','title','wait','end','cite','outro'],TEN=['setup','fine'],GR=['hook2','predict','result','ctrl','remove'],CS=['amount','but'];
function walk(P,t,amp=1){const s=Math.sin(t*9);P.pose(0,0.45*s*amp,0.3);P.pose(1,-0.45*s*amp,0.3);P.g.position.y=Math.abs(Math.cos(t*9))*0.05*amp}
const sc=(u,d,w=0.35)=>back((u-d)/w),op=(u,d,w=0.3)=>eout((u-d)/w);
function update(id,u,t,s){
 dc.visible=DC.includes(id);ten.visible=TEN.includes(id);gr.visible=GR.includes(id);cset.visible=CS.includes(id);wy.visible=id==='why';
 const L={};
 // ---- day-care defaults
 teacher.pose(0,0.08,0.1);teacher.pose(1,0.08,0.1);kid.pose(0,0.1,0.1);kid.pose(1,0.1,0.1);
 parentP.g.visible=false;parentP.pose(0,0.08,0.1);parentP.pose(1,0.08,0.1);parentP.g.position.y=0;
 kid.g.position.set(-0.45,0,0.75);kid.g.rotation.y=Math.PI/2+0.25;teacher.g.position.set(0.15,0,0.45);
 teacher.g.visible=kid.g.visible=true;setClock(0);
 if(id==='hook'){teacher.g.visible=kid.g.visible=false;setClock(10*eio(u/2.2)+Math.min(u,4)*1.5);
  L.late=['遅刻','red',V(-0.45,1.85,0.3),op(u,0.5),0,sc(u,0.5)];
  L.fine=['罰金','y',V(0.45,1.85,0.3),op(u,1.6),0,sc(u,1.6)]}
 if(id==='title'||id==='cite'||id==='outro'){setClock(0);
  if(id==='title')L.t=['Gneezy & Rustichini (2000)','',V(0,0.25,1.6),op(u,0.4),0,sc(u,0.4)]}
 if(id==='wait'){const m=lerp(0,22,clamp(u/(s.len-0.4)));setClock(m);
  kid.g.rotation.y=Math.PI/2+0.25+Math.sin(t*1.4)*0.15;
  teacher.pose(1,0.25,1.6);// checking watch
  L.c=['閉園 16:00','',V(0.85,2.3,0),op(u,0.3),0,sc(u,0.3)];
  L.kid=['まだかなあ？','',wpos(kid.head).add(V(-0.2,0.35,0)),op(u,1.6),0,sc(u,1.6),true];
  L.tch=['先生が残る','red',V(0.95,1.3,0.6),op(u,3.0),0,sc(u,3.0)]}
 if(id==='end'||id==='cite'||id==='outro'){setClock(25);
  if(id==='end'){parentP.g.visible=true;const x=lerp(3.2,0.9,eio(u/1.6));parentP.g.rotation.y=0;parentP.g.position.set(x,0,0.75);
   if(u<1.6)walk(parentP,t);else{parentP.pose(0,0.9,0.3);kid.pose(1,0.9,0.3)}
   L.p=['すみません！','',wpos(parentP.head).add(V(0.1,0.35,0)),op(u,1.7),0,sc(u,1.7),true]}}
 // ---- ten day-cares
 if(ten.visible){
  mini.forEach((m,i)=>{const r=Math.floor(i/5),c=i%5;const g=sc(u,0.15+0.07*i,0.4);
   m.h.g.scale.setScalar(0.26*(id==='setup'?Math.max(0.001,g):1));
   const on=id==='fine'&&m.fined;const k=on?sc(u,0.8+0.12*FINED.indexOf(i),0.35):0;
   m.sign.scale.setScalar(Math.max(0.001,k));m.sign.visible=k>0.01;m.sign.rotation.y=on?Math.sin(t*2+i)*0.4:0;
   const gray=id==='fine'&&!m.fined?eout((u-4.8)/0.5):0;m.h.wm.color.copy(m.base).lerp(new THREE.Color(0xd0d0d0),gray*0.6);m.h.rm.color.set(ROOF).lerp(new THREE.Color(0xa0a0a0),gray*0.7)});
  if(id==='setup'){L.a=['イスラエル・ハイファ','',V(0,-0.5,1.9),op(u,0.4),0,sc(u,0.4)];L.b=['閉園は16:00','y',V(0,2.0,-0.8),op(u,2.6),0,sc(u,2.6)]}
  if(id==='fine'){L.a=['罰金あり 6園','y',V(0,2.1,-0.8),op(u,1.6),0,sc(u,1.6)];L.b=['罰金なし 4園','',V(0,-1.0,2.2),op(u,5.0),0,sc(u,5.0)];
   L.c=['10分以上の遅刻','red',V(0,-0.4,1.8),op(u,2.4),0,sc(u,2.4)]}
 }
 // ---- coins
 if(cset.visible){
  bigCoin.visible=id==='amount';stackG.visible=lone.visible=plate.visible=id==='but';
  if(id==='amount'){const k=sc(u,0.2,0.5);bigCoin.scale.setScalar(Math.max(0.001,k));bigCoin.position.set(0,1.1+Math.sin(t*2)*0.04,0);bigCoin.rotation.y=(1-eout(u/1.2))*Math.PI*4+Math.sin(t*1.5)*0.25;
   L.a=['子ども1人・1回','',V(0,2.05,0.3),op(u,0.6),0,sc(u,0.6)];L.b=['≒ 約3ドル','y',V(0.45,0.5,0.5),op(u,4.2),0,1.2*sc(u,4.2)]}
  if(id==='but'){stack.forEach((m,i)=>{const k=eout((u-2.2-i*0.08)/0.25);m.visible=k>0.01;m.position.y=0.04+i*0.08+(1-k)*0.8});
   L.a=['今回の罰金','',V(-0.55,0.5,0.4),op(u,0.6),0,sc(u,0.6)];L.b=['もっと高額なら？','y',V(0.55,1.8,0.4),op(u,3.4),0,sc(u,3.4)];
   L.c=['著者も認める','red',V(-0.55,1.05,0.4),op(u,5.0),0,sc(u,5.0)]}
 }
 // ---- graph
 if(gr.visible){
  stripM.opacity=0;post1.visible=post2.visible=false;setBars(eB,EXP,()=>0);setBars(cB,CTRL,()=>0);
  if(id==='hook2'){setBars(tB,TEST,i=>i<4?eout((u-0.2)/0.4):eout((u-1.0-i*0.12)/0.4));stripM.opacity=0.25*eout((u-0.8)/0.4);post1.visible=true;post1.scale.y=Math.max(.001,eout((u-0.8)/0.4));
   L.a=['罰金スタート','red',V(post1.position.x,2.2,ZT+0.45),op(u,0.9),0,sc(u,0.9)];L.b=['2倍以上','y',V(0.3,2.3,ZT),op(u,3.4),0,1.3*sc(u,3.4)]}
  if(id==='predict'){setBars(tB,TEST,i=>i<4?eout((u-0.2-i*0.1)/0.4):0);setBars(eB,EXP,i=>i<4?0:eout((u-1.6-i*0.06)/0.4));
   stripM.opacity=0.25*eout((u-1.0)/0.4);post1.visible=true;post1.scale.y=Math.max(.001,eout((u-1.0)/0.4));
   L.a=['罰金前','',V(X(2.5),1.0,ZT),op(u,0.6),0,sc(u,0.6)];L.s=['罰金スタート','red',V(post1.position.x,2.2,ZT+0.45),op(u,1.0),0,sc(u,1.0)];
   L.b=['減るはず','teal',V(X(13),0.95,ZT),op(u,2.6),0,sc(u,2.6)]}
  if(['result','ctrl','remove'].includes(id)){stripM.opacity=0.25;post1.visible=true;post1.scale.y=1;
   const R=id==='result';
   setBars(tB,TEST,i=>i<4?1:i<16?(R?eout((u-1.6-(i-4)*0.28)/0.35):1):(id==='remove'?eout((u-1.8-(i-16)*0.3)/0.35):0));
   if(R){setBars(eB,EXP,i=>i<4?0:1-eout((u-1.2)/0.5));
    L.x=['予想は ×','',V(X(13),0.9,ZT),1-eout((u-1.3)/0.3),0,1];
    L.a=['約8件','',V(X(2.5),0.95,ZT),op(u,3.8),0,sc(u,3.8)];L.b=['約20件','red',V(X(14.5),1.95,ZT),op(u,6.4),0,sc(u,6.4)];
    L.c=['2倍以上','y',V(X(10),2.0,ZT+0.3),op(u,7.6),0,1.2*sc(u,7.6)];L.s=['罰金スタート','red',V(post1.position.x,2.2,ZT+0.45),1,0,1]}
   if(id==='ctrl'){setBars(cB,CTRL,i=>i<16?eout((u-0.4-i*0.06)/0.35):0);
    L.a=['罰金なしの園','',V(X(8),1.25,ZC),op(u,1.4),0,sc(u,1.4)];L.b=['罰金ありの園','red',V(X(12),2.0,ZT),op(u,2.4),0,sc(u,2.4)]}
   if(id==='remove'){setBars(cB,CTRL,i=>i<16?1:eout((u-1.8-(i-16)*0.3)/0.35));post2.visible=true;post2.scale.y=Math.max(.001,eout((u-0.3)/0.4));
    stripM.opacity=0.25;L.s=['罰金やめる','',V(post2.position.x,2.2,ZT+0.45),op(u,0.5),0,sc(u,0.5)];
    L.a=['減らない','red',V(X(18.5),1.85,ZT+0.3),op(u,4.0),0,1.15*sc(u,4.0)]}
  }
 }
 // ---- why
 if(id==='why'){const flip=eio((u-4.4)/0.8);
  heart.visible=flip<0.5;tag.visible=flip>=0.5;
  heart.rotation.y=flip*Math.PI;heart.scale.setScalar(Math.max(0.001,sc(u,0.5,0.4)*(1-flip*0.3))*(1+0.05*Math.sin(t*5)));heart.position.y=2.2+Math.sin(t*2)*0.05;
  tag.rotation.y=(flip-1)*Math.PI;tag.rotation.z=Math.sin(t*1.8)*0.12;tag.scale.setScalar(0.7+0.3*flip);
  why1.pose(0,0.08,0.1);why1.pose(1,0.08,0.1);
  L.a=['先生に悪い…','',V(0.75,2.95,0.2),op(u,2.0)*(1-eout((u-4.3)/0.3)),0,sc(u,2.0)];
  L.b=['払えば遅れてOK','y',V(0.75,2.95,0.2),op(u,5.0),0,sc(u,5.0)];
  L.c=['罰金は 値段である','red',V(0.75,1.35,0.4),op(u,8.4),0,sc(u,8.4)]}
 return L;
}
return {SHOTS,update};
}
