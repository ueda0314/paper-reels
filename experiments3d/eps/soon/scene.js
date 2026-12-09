// Soon, Brass, Heinze & Haynes (2008) scene: fMRI + letter stream + left/right buttons
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,mergeVertices,person}=K;

// ================= SCANNER SET
const lab=new THREE.Group();scene.add(lab);
const BORE_Y=1.25,BORE_R=0.52;
{// scanner body: rounded square with a round hole, extruded along x
 const s=new THREE.Shape();const w=1.25,r=0.35;
 s.moveTo(-w+r,-w);s.lineTo(w-r,-w);s.quadraticCurveTo(w,-w,w,-w+r);s.lineTo(w,w-r);s.quadraticCurveTo(w,w,w-r,w);s.lineTo(-w+r,w);s.quadraticCurveTo(-w,w,-w,w-r);s.lineTo(-w,-w+r);s.quadraticCurveTo(-w,-w,-w+r,-w);
 const h=new THREE.Path();h.absarc(0,0,BORE_R,0,Math.PI*2,true);s.holes.push(h);
 const g=new THREE.ExtrudeGeometry(s,{depth:1.3,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.06,bevelSegments:4,curveSegments:48});
 g.translate(0,0,-0.65);
 const body=mesh(g,mat(0xf7f7f2,{roughness:.35}),V(0,BORE_Y,0),lab);body.rotation.y=Math.PI/2;
 const ring=mesh(new THREE.TorusGeometry(BORE_R+0.02,0.035,12,64),mat(0x2a9d8f,{roughness:.4}),V(-0.72,BORE_Y,0),lab);ring.rotation.y=Math.PI/2;
 const inner=mesh(new THREE.CylinderGeometry(BORE_R,BORE_R,1.3,48,1,true),mat(0xdfe6e9,{roughness:.6,side:THREE.BackSide}),V(0,BORE_Y,0),lab);inner.rotation.z=Math.PI/2;
 rbox(0.5,0.18,0.02,0.04,mat(0x2a9d8f),V(-0.4,BORE_Y+0.95,1.37),lab);
}
// bed
const bedM=mat(0x3d405b,{roughness:.5}),padM=mat(0x8ecae6,{roughness:.7});
rbox(3.1,0.12,0.8,0.05,bedM,V(-0.85,0.9,0),lab);
rbox(2.9,0.07,0.72,0.035,padM,V(-0.85,0.98,0),lab);
rbox(0.9,0.8,0.7,0.06,bedM,V(-1.85,0.42,0),lab);
// person lying on back, head into the bore (+x), face up (+y)
const P=person({shirt:0x2a9d8f,hair:0x3b2a20,seated:false});
P.g.rotation.z=-Math.PI/2;P.g.position.set(-1.98,1.31,0);P.g.rotation.order='ZYX';
lab.remove(P.g);lab.add(P.g);
// arms along the body (hands toward the feet)
P.pose(0,0.12,0.05);P.pose(1,0.12,0.05);
// button boxes: person's left = +z (camera side), right = -z
const boxM=mat(0x2b2d42,{roughness:.4});
const btn={};
for(const [side,i] of [['L',0],['R',1]]){
 const g=new THREE.Group();g.position.set(0,-0.3,0);P.arms[i].hand.add(g);
 rbox(0.12,0.26,0.16,0.04,boxM,V(0,0,0),g);
 const bm=new THREE.MeshStandardMaterial({color:side==='L'?0xe63946:0x457b9d,roughness:.35,emissive:side==='L'?0xff2d40:0x3aa0ff,emissiveIntensity:0});
 const d=mesh(new THREE.SphereGeometry(0.06,24,12,0,Math.PI*2,0,Math.PI/2),bm,V(-0.06,0,0),g);d.rotation.z=Math.PI/2;
 btn[side]={g,d,bm};
}
// letter screen (what the participant sees via the mirror)
const SEQ='KTHBWQZXFLNRSCDGPVJM';
const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d');
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
let lastLetter=-1;
function drawLetter(i,hl){const key=i*2+(hl?1:0);if(key===lastLetter)return;lastLetter=key;
 cx.fillStyle='#10162f';cx.fillRect(0,0,256,256);cx.fillStyle=hl?'#ffe14d':'#ffffff';cx.font='900 170px "JP", sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(SEQ[i%SEQ.length],128,138);tex.needsUpdate=true}
const screenG=new THREE.Group();screenG.position.set(-1.25,2.55,0.25);screenG.rotation.x=-0.25;lab.add(screenG);
rbox(1.0,1.0,0.08,0.06,mat(0x2b2d42,{roughness:.35}),V(0,0,-0.05),screenG);
const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.86,0.86),new THREE.MeshBasicMaterial({map:tex}));scr.position.z=0.001;screenG.add(scr);
const markRing=new THREE.Mesh(new THREE.RingGeometry(0.36,0.42,48),new THREE.MeshBasicMaterial({color:0xff4d6d,transparent:true,opacity:0}));markRing.position.z=0.01;screenG.add(markRing);
// dashed "mirror" beam from screen to face
const beamM=new THREE.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:0});
const beam=[];for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.025,10,8),beamM);lab.add(m);beam.push(m)}
const beamA=V(-1.0,2.05,0.3),beamB=V(-0.1,1.5,0.05);
beam.forEach((m,i)=>m.position.lerpVectors(beamA,beamB,i/7));

// ================= BRAIN SET (dark close-ups)
const bs=new THREE.Group();bs.position.set(0,1.5,0);scene.add(bs);bs.visible=false;
let bg=new THREE.IcosahedronGeometry(0.25,6);bg.deleteAttribute('normal');bg.deleteAttribute('uv');bg=mergeVertices(bg);{const p=bg.attributes.position;const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();let r=0.25*(1+0.07*Math.sin(n.x*17+n.y*5)*Math.sin(n.y*15+n.z*3)*Math.sin(n.z*16+n.x*2));v.copy(n).multiplyScalar(r);v.x*=1.22;v.y*=0.9;if(Math.abs(v.z)<0.03)v.z*=0.3;p.setXYZ(i,v.x,v.y,v.z)}bg.computeVertexNormals()}
const brainM=new THREE.MeshStandardMaterial({color:0xf7a1b5,roughness:.45,emissive:0xff6a3d,emissiveIntensity:0.05});
const brainHold=new THREE.Group();brainHold.scale.setScalar(2.2);bs.add(brainHold);
const brain=mesh(bg,brainM,V(0,0,0),brainHold);
// glowing regions: frontopolar (front = -x) and precuneus (back-top, medial)
function blob(p,c){const m=new THREE.Mesh(new THREE.SphereGeometry(0.05,24,16),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.NormalBlending}));m.position.copy(p);brainHold.add(m);
 const h=new THREE.Mesh(new THREE.SphereGeometry(0.085,24,16),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));h.position.copy(p);brainHold.add(h);return [m,h]}
const fp=blob(V(-0.27,0.02,0.07),0x00e0b0),pc=blob(V(0.16,0.15,0.09),0x00e0b0);
const brainLight=new THREE.PointLight(0x29ffd0,0,4);brainLight.position.set(-1.0,0.2,0.6);bs.add(brainLight);
function glow(a){for(const [m,h] of [fp,pc]){m.material.opacity=0.9*a;h.material.opacity=0.35*a}brainLight.intensity=2.5*a}
// scan grid ring around brain
const scanM=new THREE.MeshBasicMaterial({color:0x7aa2ff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false});
const scan=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.008,6,96),scanM);bs.add(scan);

// ================= TIMELINE SET (expect / result)
const tl=new THREE.Group();scene.add(tl);tl.visible=false;
const track=rbox(4.0,0.12,0.5,0.06,mat(0xffffff,{roughness:.5}),V(0,0.06,0),tl);
function pillar(c,h=1){const g=new THREE.Group();tl.add(g);rbox(0.36,h,0.36,0.08,mat(c,{roughness:.45}),V(0,h/2,0),g);mesh(new THREE.SphereGeometry(0.2,32,20),mat(c,{roughness:.35}),V(0,h+0.12,0),g);return g}
const pB=pillar(0x2a9d8f,0.9),pW=pillar(0xe63946,0.7),pM=pillar(0x3d405b,0.5);
const ticks=[];for(let i=-10;i<=0;i++){const m=rbox(0.03,0.04,0.3,0.01,mat(0xbbbbbb),V(0,0.13,0),tl);ticks.push([i,m])}
const brM=new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffb000,emissiveIntensity:.3});
const bracket=new THREE.Group();tl.add(bracket);
const brBar=rbox(1,0.06,0.06,0.03,brM,V(0,0,0),bracket);
const brL=rbox(0.06,0.25,0.06,0.03,brM,V(-0.5,-0.1,0),bracket),brR=rbox(0.06,0.25,0.06,0.03,brM,V(0.5,-0.1,0),bracket);
function setBracket(x0,x1,y,s){const w=Math.abs(x1-x0);bracket.position.set((x0+x1)/2,y,0);brBar.scale.set(w*Math.max(.001,s),1,1);brL.position.x=-w/2*s;brR.position.x=w/2*s;const v=s>0.01;brL.visible=brR.visible=brBar.visible=v}

// ================= ACCURACY SET
const ac=new THREE.Group();scene.add(ac);ac.visible=false;
rbox(2.6,0.12,1.0,0.06,mat(0xffffff,{roughness:.5}),V(0,0.06,0),ac);
const BH=2.0;// 100% height
function bar(x,c){const g=new THREE.Group();g.position.set(x,0.12,0);ac.add(g);rbox(0.7,1,0.7,0.1,mat(c,{roughness:.4}),V(0,0.5,0),g);return g}
const ghostM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.35,roughness:.3});
for(const x of [-0.6,0.6])rbox(0.74,BH,0.74,0.1,ghostM,V(x,0.12+BH/2,0),ac);
const bChance=bar(-0.6,0x9aa0a6),bPred=bar(0.6,0xffc300);
const half=rbox(2.5,0.03,0.03,0.015,mat(0x111111),V(0,0.12+BH*0.5,0.42),ac);

const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(-1.2,2.0,5.6),V(0,1.75,0),V(-2.0,2.1,5.0),V(0,1.75,0),'dark',34],
 hook2:[V(-2.6,2.2,5.6),V(-0.1,1.7,0),V(-2.0,2.1,5.2),V(-0.1,1.7,0),'dark',36],
 title:[V(-4.6,3.6,7.4),V(-0.7,2.0,0),V(-3.4,3.1,6.4),V(-0.7,2.0,0),'cream',34],
 task:[V(-1.2,2.7,2.7),V(-1.55,1.3,0),V(-1.35,2.5,2.4),V(-1.55,1.3,0),'cream',36],
 letters:[V(-3.0,3.0,4.6),V(-0.9,2.25,0),V(-2.7,2.85,4.2),V(-0.9,2.25,0),'cream',40],
 mark:[V(-2.2,2.9,4.6),V(-0.8,2.15,0),V(-2.4,2.8,4.2),V(-0.8,2.15,0),'cream',42],
 expect:[V(0,2.4,10.0),V(0,1.0,0),V(0,2.4,9.6),V(0,1.0,0),'mint',34],
 result:[V(0,2.4,9.6),V(0,1.0,0),V(-0.1,2.6,12.6),V(-0.1,1.0,0),'mint',34],
 acc:[V(1.2,2.5,9.8),V(0,1.1,0),V(0.6,2.3,9.2),V(0,1.1,0),'sky',34],
 q:[V(-1.8,2.0,5.4),V(0,1.75,0),V(1.4,2.1,5.4),V(0,1.75,0),'dark',34],
 end:[V(-3.2,2.9,5.6),V(-0.9,1.7,0),V(-5.0,4.6,8.8),V(-0.8,1.6,0),'lav',34],
};
const BRAIN=['hook','hook2','q'],TL=['expect','result'];
function press(side,u){const k=Math.max(0,Math.sin(Math.PI*clamp(u/0.5)));btn[side].d.position.x=-0.06+0.03*k;btn[side].bm.emissiveIntensity=1.6*k;
 const i=side==='L'?0:1;P.pose(i,0.12+0.02*k,0.05+0.05*k);return k}
function update(id,u,t,s){
 lab.visible=!BRAIN.includes(id)&&!TL.includes(id)&&id!=='acc';bs.visible=BRAIN.includes(id);tl.visible=TL.includes(id);ac.visible=id==='acc';
 // letters always running (0.5 s each)
 const li=Math.floor(t/0.5);
 // defaults
 for(const k in btn){btn[k].d.position.x=-0.06;btn[k].bm.emissiveIntensity=0}
 P.pose(0,0.12,0.05);P.pose(1,0.12,0.05);
 markRing.material.opacity=0;beamM.opacity=0;screenG.visible=['letters','mark','title','end','cite','outro'].includes(id);
 glow(0);scanM.opacity=0;brainM.emissiveIntensity=0.05;
 const L={};// key -> [txt,cls,world,op,dy,scale,bub]
 if(bs.visible){
  brainHold.rotation.y=-0.35+Math.sin(t*0.5)*0.12;
  scan.rotation.set(Math.PI/2,0,0);scan.position.y=Math.sin(t*1.6)*0.55;scan.scale.setScalar(Math.sqrt(Math.max(0.05,1-Math.pow(scan.position.y/0.75,2))));
 }
 if(id==='hook'){scanM.opacity=0.8;const pl=0.5+0.5*Math.sin(t*5);glow(0.35+0.5*pl);brainM.emissiveIntensity=0.15+0.2*pl}
 if(id==='hook2'){
  scanM.opacity=0.8;const g=eout((u-0.4)/1.2);glow(g*(0.8+0.2*Math.sin(t*9)));
  const n=Math.max(0,10-Math.floor(clamp(u/(s.len-0.9))*10));
  for(let k=0;k<=10;k++){const on=k===n;L['n'+k]=[k===0?'0秒':`−${k}秒`,'',V(0,0.6,0.5),on?1:0,0,1.4]}
  L.pred=['予測：左','teal',wpos(fp[0]).add(V(-0.35,0.45,0.3)),eout((u-1.0)/0.25),0,back((u-1.0)/0.3)];
  L.will=['決めた！','',V(0.65,2.0,0.4),eout((u-3.4)/0.2),0,back((u-3.4)/0.3),true];
 }
 if(id==='q'){const pl=0.5+0.5*Math.sin(t*5);glow(0.4+0.5*pl);scanM.opacity=0.5;
  L.you=['あなた？','y',V(0,2.15,0.3),eout((u-0.2)/0.3),0,back((u-0.2)/0.35)];
  L.br=['10秒前の脳？','red',V(0,0.75,0.4),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)]}
 if(id==='title'){L.t=['Soon et al. (2008)','',V(-1.3,0.45,1.0),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)];drawLetter(li,false)}
 if(id==='task'){
  const a=press('L',u-1.4),b=press('R',u-2.9);
  L.l=['左','red',wpos(btn.L.g).add(V(0,0.2,0.12)),eout((u-1.4)/0.2),0,back((u-1.4)/0.3)];
  L.r=['右','',wpos(btn.R.g).add(V(0,0.13,0)),eout((u-2.9)/0.2),0,back((u-2.9)/0.3)];
 }
 if(id==='letters'){drawLetter(li,false);beamM.opacity=0.5+0.4*Math.sin(t*6);
  L.c=['0.5秒ごと','y',screenG.position.clone().add(V(0.0,-0.68,0.2)),eout((u-0.8)/0.3),0,back((u-0.8)/0.35)]}
 if(id==='mark'){
  const tm=s.start+1.6;const frozen=u>1.6;drawLetter(frozen?Math.floor(tm/0.5):li,frozen);beamM.opacity=0.5;
  if(frozen){markRing.material.opacity=1;markRing.scale.setScalar(1+0.4*Math.max(0,1-(u-1.6)/0.4))}
  L.wb=['押そう！','',wpos(P.head).add(V(-0.5,0.45,0.3)),eout((u-1.5)/0.2),0,back((u-1.5)/0.3),true];
  L.here=['この文字！','red',screenG.position.clone().add(V(0.0,-0.68,0.2)),eout((u-1.9)/0.2),0,back((u-1.9)/0.3)];
  press('L',u-2.2);
 }
 if(id==='expect'||id==='result'){
  // time axis: expect = Libet scale (zoomed in), result = zoom out to −10 s
  const z=id==='result'?eio((u-0.3)/1.4):0;
  const SX=lerp(3.4,0.28,z),OFF=lerp(0.9,1.35,z);
  const tx=t=>t*SX+OFF;
  const wsc=lerp(1,0.62,z);
  track.scale.x=1;track.position.x=lerp(-0.2,-0.12,z);
  ticks.forEach(([i,m])=>{m.position.x=tx(i/(z>0.5?1:10));m.visible=z>0.5||i>=-8});
  const rise=(g,d)=>{const q=back((u-d)/0.55);g.scale.set(wsc,Math.max(0.001,q),wsc)};
  const tB=id==='result'?lerp(-0.55,-10,eio((u-1.6)/1.2)):-0.55,tW=id==='result'?lerp(-0.2,-1.0,eio((u-1.6)/1.2)):-0.2;
  pB.position.set(tx(tB),0.12,0);pW.position.set(tx(tW),0.12,0);pM.position.set(tx(0),0.12,0);
  if(id==='result')pB.position.y=0.12+Math.sin(Math.PI*clamp((u-1.6)/1.2))*0.5;
  if(id==='expect'){rise(pB,0.5);rise(pW,1.1);rise(pM,1.7);setBracket(tx(-0.55),tx(-0.2),1.62,back((u-2.6)/0.4));
   L.a=['脳の準備\n−0.55秒','teal',V(tx(-0.55),1.3,0.3),eout((u-0.6)/0.3),0,back((u-0.6)/0.35)];
   L.b=['決めた −0.2秒','red',V(tx(-0.2),1.12,0.3),eout((u-1.2)/0.3),0,back((u-1.2)/0.35)];
   L.c=['押す 0秒','',V(tx(0),0.82,0.3),eout((u-1.8)/0.3),0,back((u-1.8)/0.35)];
   L.d=['0.35秒','y',V(tx(-0.375),1.92,0),eout((u-2.7)/0.3),0,back((u-2.7)/0.35)]}
  else{[pB,pW,pM].forEach(g=>g.scale.set(wsc,1,wsc));
   setBracket(tx(tB),tx(tW),1.62,back((u-5.9)/0.4));
   L.a=['脳の活動から\n左右を予測','teal',V(tx(-10),1.3,0.3),eout((u-2.0)/0.3),0,back((u-2.0)/0.35)];
   L.b=['決めた','red',V(tx(tW)-0.18,1.25,0.3),eout((u-4.2)/0.3),0,back((u-4.2)/0.35)];
   L.c=['押す','',V(tx(0),0.85,0.3),eout((u-4.2)/0.3),0,back((u-4.2)/0.35)];
   L.d=['最大7〜10秒前','y',V(tx(-5.5),1.92,0),eout((u-6.0)/0.3),0,1.25*back((u-6.0)/0.35)]}
 }
 if(id==='acc'){
  const g1=back((u-0.5)/0.6),g2=back((u-1.5)/0.6);
  bChance.scale.set(1,Math.max(0.001,BH*0.5*g1),1);bPred.scale.set(1,Math.max(0.001,BH*0.6*g2),1);
  L.a=['偶然\n50%','',V(-0.6,0.12+BH*0.5+0.35,0.4),eout((u-0.7)/0.3),0,back((u-0.7)/0.35)];
  L.b=['脳から予測\n約60%','y',V(0.6,0.12+BH*0.6+0.4,0.4),eout((u-1.7)/0.3),0,back((u-1.7)/0.35)];
  L.c=['「決まっていた」\nとは言えない','red',V(0,0.55,0.9),eout((u-4.0)/0.3),0,back((u-4.0)/0.35)];
 }
 if(id==='end'||id==='cite'||id==='outro'){drawLetter(li,false)}
 return L;
}
return {SHOTS,update};
}
