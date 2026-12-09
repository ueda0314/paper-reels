// Lepper, Greene & Nisbett (1973) — expected reward undermines preschoolers' interest in drawing
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
// ---------- playroom set ----------
const set=new THREE.Group();scene.add(set);
const wallM=mat(0xf7e8c8,{roughness:.9}),trimM=mat(0xe9a96b,{roughness:.8});
// back wall (z=-2.4) with a one-way mirror window at x=2.2 (y 0.9..1.9, w 1.6)
const WX=2.2,WW=1.6,WY0=0.9,WY1=1.9;
rbox(WX-WW/2+4.5,3.0,0.2,0.03,wallM,V((-4.5+WX-WW/2)/2,1.5,-2.5),set);
rbox(4.5-(WX+WW/2),3.0,0.2,0.03,wallM,V((WX+WW/2+4.5)/2,1.5,-2.5),set);
rbox(WW,WY0,0.2,0.03,wallM,V(WX,WY0/2,-2.5),set);rbox(WW,3.0-WY1,0.2,0.03,wallM,V(WX,(WY1+3.0)/2,-2.5),set);
rbox(9,0.18,0.24,0.03,trimM,V(0,0.09,-2.4),set);
const frM=mat(0x8d6e63,{roughness:.6});
rbox(WW+0.16,0.08,0.3,0.02,frM,V(WX,WY0,-2.45),set);rbox(WW+0.16,0.08,0.3,0.02,frM,V(WX,WY1,-2.45),set);
rbox(0.08,WY1-WY0,0.3,0.02,frM,V(WX-WW/2,(WY0+WY1)/2,-2.45),set);rbox(0.08,WY1-WY0,0.3,0.02,frM,V(WX+WW/2,(WY0+WY1)/2,-2.45),set);
const glassM=new THREE.MeshStandardMaterial({color:0x3a4a5c,roughness:.08,metalness:.6,transparent:true,opacity:.72});
const glass=mesh(new THREE.PlaneGeometry(WW,WY1-WY0),glassM,V(WX,(WY0+WY1)/2,-2.47),set);glass.castShadow=false;
// observer room behind the mirror (dim)
rbox(3.2,3.0,0.2,0.03,mat(0x2b2d42,{roughness:.9}),V(WX,1.5,-4.0),set);
// left wall
rbox(0.2,3.0,5,0.03,mat(0xf2dfbd,{roughness:.9}),V(-4.5,1.5,0),set);
// rug
const rug=mesh(new THREE.CircleGeometry(1.5,48),mat(0x9ad1c4,{roughness:1}),V(0,0.008,0.1),set);rug.rotation.x=-PI/2;rug.castShadow=false;
// toy shelf + blocks (left back)
const shelfM=mat(0xd9a066);rbox(1.8,1.0,0.45,0.04,shelfM,V(-2.9,0.5,-2.1),set);rbox(1.7,0.05,0.4,0.01,mat(0xc48a52),V(-2.9,0.52,-2.08),set);
const BC=[0xe63946,0x2a9d8f,0xf4a261,0x457b9d,0xe9c46a,0x8e7dbe];
for(let i=0;i<6;i++)rbox(0.2,0.2,0.2,0.03,mat(BC[i]),V(-3.6+i*0.28,0.65+(i%2)*0.02,-2.05),set);
for(let i=0;i<5;i++)rbox(0.22,0.18,0.22,0.03,mat(BC[(i+2)%6]),V(-3.5+i*0.3,0.13,-2.05),set);
// blocks on floor (free-play)
const floorBlocks=[[-2.3,-0.6,0],[-2.05,-0.75,1],[-2.2,-0.65,2,0.2]];
for(const [x,z,c,y=0] of floorBlocks)rbox(0.2,0.2,0.2,0.03,mat(BC[c]),V(x,0.1+y,z),set);
// easel (right)
const easel=new THREE.Group();easel.position.set(3.3,0,-1.3);easel.rotation.y=-0.5;set.add(easel);
for(const x of [-0.35,0.35])limb(V(x,0,0.1),V(x*0.6,1.5,0),0.03,frM,easel);
rbox(0.9,0.7,0.04,0.02,mat(0xffffff),V(0,1.05,0.08),easel);
// ---------- tables, chairs, markers, paper ----------
const tableM=mat(0xf4a261),legM=mat(0xe0884a),chairM=mat(0x4ea8de);
function table(x,z,w=1.3){const g=new THREE.Group();g.position.set(x,0,z);set.add(g);rbox(w,0.06,0.7,0.03,tableM,V(0,0.55,0),g);
 for(const sx of [-1,1])for(const sz of [-1,1])limb(V(sx*(w/2-0.08),0,sz*0.27),V(sx*(w/2-0.08),0.53,sz*0.27),0.03,legM,g);return g}
const T0=table(0,0.15),T1=table(-2.2,0.35);
const MC=[0xe63946,0xf4a261,0xe9c46a,0x2a9d8f,0x457b9d,0x8e7dbe];
function markerCup(parent,p){const g=new THREE.Group();g.position.copy(p);parent.add(g);
 mesh(new THREE.CylinderGeometry(0.07,0.06,0.12,20),mat(0xffffff),V(0,0.06,0),g);
 MC.forEach((c,i)=>{const a=i/MC.length*PI*2;const m=mesh(new THREE.CylinderGeometry(0.015,0.015,0.2,10),mat(c),V(0.035*Math.cos(a),0.15,0.035*Math.sin(a)),g);m.rotation.z=0.12*Math.cos(a);m.rotation.x=0.12*Math.sin(a)});return g}
markerCup(T0,V(0.45,0.58,-0.15));markerCup(T1,V(0.45,0.58,-0.15));
// paper with a live canvas drawing
function drawPaper(parent,p,rotY=0){const cv=document.createElement('canvas');cv.width=256;cv.height=340;const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const m=mesh(new THREE.PlaneGeometry(0.42,0.56),new THREE.MeshStandardMaterial({map:tex,roughness:.9}),p,parent);m.rotation.set(-PI/2,0,rotY);m.castShadow=false;
 return {m,cv,ctx:cv.getContext('2d'),tex,last:-1}}
// stroke sets
const GOOD=[{c:'#2a9d8f',w:10,p:[[20,290],[80,286],[140,292],[236,288]]},
 {c:'#e63946',w:9,p:[[50,280],[50,190],[150,190],[150,280],[50,280]]},
 {c:'#8d5524',w:9,p:[[38,195],[100,130],[162,195]]},
 {c:'#457b9d',w:8,p:[[85,280],[85,235],[115,235],[115,280]]},
 {c:'#e9c46a',w:10,p:Array.from({length:17},(_,i)=>[205+26*Math.cos(i/16*PI*2),60+26*Math.sin(i/16*PI*2)])},
 {c:'#e9c46a',w:6,p:[[205,22],[205,10]]},{c:'#e9c46a',w:6,p:[[240,60],[252,60]]},{c:'#e9c46a',w:6,p:[[170,60],[158,60]]},{c:'#e9c46a',w:6,p:[[230,90],[240,100]]},
 {c:'#2a9d8f',w:16,p:[[205,285],[205,225]]},{c:'#52b788',w:14,p:Array.from({length:15},(_,i)=>[205+32*Math.cos(i/14*PI*2),195+28*Math.sin(i/14*PI*2)])},
 {c:'#8e7dbe',w:7,p:[[30,60],[45,45],[60,60],[75,45],[90,60]]}];
const POOR=[{c:'#457b9d',w:8,p:[[40,250],[90,170],[120,260],[150,180],[200,250]]},{c:'#457b9d',w:8,p:[[60,120],[110,90],[160,130]]}];
function paint(P,strokes,prog){const q=Math.round(prog*200)/200;if(q===P.last)return;P.last=q;const c=P.ctx;c.fillStyle='#fffdf6';c.fillRect(0,0,256,340);
 const tot=strokes.reduce((a,s)=>a+s.p.length-1,0);let left=q*tot;c.lineCap='round';c.lineJoin='round';
 for(const s of strokes){if(left<=0)break;c.strokeStyle=s.c;c.lineWidth=s.w;c.beginPath();c.moveTo(...s.p[0]);
  for(let i=1;i<s.p.length&&left>0;i++){const f=Math.min(1,left);const [x0,y0]=s.p[i-1],[x1,y1]=s.p[i];c.lineTo(x0+(x1-x0)*f,y0+(y1-y0)*f);left-=1}c.stroke()}
 P.tex.needsUpdate=true}
const P0=drawPaper(T0,V(0,0.585,0.02));
const P1=drawPaper(T1,V(-0.3,0.585,0.02)),P2=drawPaper(T1,V(0.3,0.585,0.02));
// ---------- certificate (Good Player Award) ----------
function starGeo(r=0.1,d=0.02){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,rr=i%2?r*0.45:r;const x=rr*Math.cos(a),y=rr*Math.sin(a);i?s.lineTo(x,y):s.moveTo(x,y)}s.closePath();
 return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:2})}
const goldM=mat(0xf2c230,{metalness:.7,roughness:.25}),ribM=mat(0xd62839,{roughness:.5});
const certCv=document.createElement('canvas');certCv.width=512;certCv.height=320;const certTex=new THREE.CanvasTexture(certCv);certTex.colorSpace=THREE.SRGBColorSpace;let certDrawn=false;
function drawCert(){const c=certCv.getContext('2d');c.fillStyle='#fff8e1';c.fillRect(0,0,512,320);c.strokeStyle='#d4a017';c.lineWidth=14;c.strokeRect(14,14,484,292);c.lineWidth=4;c.strokeRect(34,34,444,252);
 c.fillStyle='#7a4b00';c.font='900 64px JP';c.textAlign='center';c.fillText('よくできました',256,150);c.font='700 30px JP';c.fillStyle='#8d6e63';c.fillText('Good Player Award',256,215);
 c.fillStyle='#bfa57a';c.fillRect(150,250,212,4);certTex.needsUpdate=true;certDrawn=true}
function cert(){const g=new THREE.Group();scene.add(g);
 rbox(0.5,0.32,0.02,0.008,mat(0xfff8e1),V(0,0,0),g);const face=mesh(new THREE.PlaneGeometry(0.48,0.3),new THREE.MeshStandardMaterial({map:certTex,roughness:.8}),V(0,0,0.0105),g);face.castShadow=false;
 const st=mesh(starGeo(0.075,0.015),goldM,V(-0.17,-0.07,0.012),g);
 for(const s of [-1,1]){const r=rbox(0.045,0.13,0.01,0.004,ribM,V(-0.17+s*0.03,-0.17,0.008),g);r.rotation.z=s*0.3}
 g.visible=false;return {g,st}}
const C0=cert(),C1=cert(),C2=cert();
// ---------- people ----------
const kidCol=[[0xff7b9c,0x5b3a29],[0x4ea8de,0x2b2118],[0x80b918,0x8d5524],[0xffb703,0x3d2b1f],[0x9d4edd,0x1b1b1b],[0xfb8500,0x6f4518]];
function kid(i,seated=true){const [sh,hr]=kidCol[i];const Q=person({seated,shirt:sh,pants:0x3d405b,hair:hr});Q.g.scale.setScalar(0.6);Q.seated=seated;
 if(seated){Q.chair=new THREE.Group();scene.add(Q.chair);rbox(0.42,0.05,0.4,0.03,chairM,V(0,0.4,0),Q.chair);rbox(0.42,0.4,0.05,0.03,chairM,V(0,0.62,-0.2),Q.chair);
  for(const sx of [-1,1])for(const sz of [-1,1])limb(V(sx*0.17,0,sz*0.16),V(sx*0.17,0.39,sz*0.16),0.022,chairM,Q.chair)}
 return Q}
const KS=[0,1,2,3,4].map(i=>kid(i));const K0=KS[0];
const ST=[kid(0,false),kid(3,false),kid(5,false)]; // standing kids for "groups"
const E=person({seated:false,shirt:0xf1f1f1,pants:0x4a4e69,hair:0x222222,glasses:true});
const O=person({seated:false,shirt:0x52616b,pants:0x2b2d42,hair:0x3d2b1f,glasses:true});
// stopwatch held by observer
const sw=new THREE.Group();scene.add(sw);{const f=mesh(new THREE.CylinderGeometry(0.09,0.09,0.03,24),mat(0xdddddd,{metalness:.5,roughness:.3}),V(0,0,0),sw);f.rotation.x=PI/2;mesh(new THREE.CylinderGeometry(0.075,0.075,0.035,24),mat(0xffffff),V(0,0,0.002),sw).rotation.x=PI/2;rbox(0.03,0.04,0.03,0.01,mat(0x888888),V(0,0.11,0),sw)}
const swH=new THREE.Group();sw.add(swH);swH.position.z=0.025;rbox(0.012,0.065,0.01,0.004,mat(0xe63946),V(0,0.03,0),swH);
// clock (6 minutes)
const clock=new THREE.Group();scene.add(clock);clock.visible=false;
{const f=mesh(new THREE.CylinderGeometry(0.42,0.42,0.06,40),mat(0xffffff),V(0,0,0),clock);f.rotation.x=PI/2;mesh(new THREE.TorusGeometry(0.43,0.045,12,40),mat(0x111111),V(0,0,0.01),clock);
 for(let i=0;i<12;i++){const a=i/12*PI*2;rbox(0.03,i%3?0.06:0.1,0.02,0.01,mat(0x111111),V(0.34*Math.sin(a),0.34*Math.cos(a),0.04),clock).rotation.z=-a}}
const sweepM=new THREE.MeshBasicMaterial({color:0x2a9d8f,transparent:true,opacity:.55});let sweep=null;
const hM=new THREE.Group();clock.add(hM);hM.position.z=0.06;rbox(0.03,0.32,0.02,0.01,mat(0xe63946),V(0,0.14,0),hM);
function setSweep(f){if(sweep){clock.remove(sweep);sweep.geometry.dispose()}sweep=new THREE.Mesh(new THREE.CircleGeometry(0.36,40,PI/2-f*PI*2,f*PI*2),sweepM);sweep.position.z=0.035;clock.add(sweep)}
// ---------- charts ----------
const st=new THREE.Group();scene.add(st);st.visible=false;
rbox(3.0,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),st);
const BARX=[-0.85,0,0.85];
const bars=[0x9aa5b1,0x7fb7be,0xe76f51].map((c,i)=>{const b=new THREE.Group();b.position.set(BARX[i],0.1,0);st.add(b);rbox(0.55,1,0.55,0.08,mat(c),V(0,0.5,0),b);b.scale.set(1,0.001,1);return b});
const BH=1.3/20; // height per 1%
const st2=new THREE.Group();scene.add(st2);st2.visible=false;
rbox(2.2,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),st2);
const bars2=[[-0.5,0x9aa5b1],[0.5,0xe76f51]].map(([x,c])=>{const b=new THREE.Group();b.position.set(x,0.1,0);st2.add(b);rbox(0.6,1,0.6,0.08,mat(c),V(0,0.5,0),b);b.scale.set(1,0.001,1);return b});
// two framed drawings for "quality"
const qd=new THREE.Group();scene.add(qd);qd.visible=false;
function frameDraw(x,strokes){const g=new THREE.Group();g.position.set(x,1.25,0);qd.add(g);rbox(0.98,1.26,0.06,0.03,mat(0xc9a27c),V(0,0,-0.04),g);
 const P=drawPaper(g,V(0,0,0.0));P.m.rotation.set(0,0,0);P.m.scale.set(2.1,2.1,1);paint(P,strokes,1);
 for(const sx of [-1,1])limb(V(sx*0.3,-1.25,0.25),V(sx*0.2,-0.4,0),0.025,frM,g);return {g,P}}
const QG=frameDraw(-0.75,GOOD),QP=frameDraw(0.75,POOR);

// ---------- motion helpers ----------
function seat(Q,x,z,ry=PI/2){Q.g.visible=true;Q.chair.visible=true;Q.g.position.set(x,-0.02,z);Q.g.rotation.set(0,ry,0);
 Q.chair.position.set(x-0.12*Math.sin(ry)*0,0,z-0.02);Q.chair.rotation.y=ry-PI/2;}
function drawArm(Q,t,on=1,ph=0){Q.pose(0,1.05+0.12*Math.sin(t*9+ph)*on,0.55+0.18*Math.sin(t*7+ph)*on,0.12*Math.sin(t*5+ph)*on);Q.pose(1,0.85,0.75);Q.head.rotation.z=0.32+0.03*Math.sin(t*3+ph)*on;Q.g.rotation.z=0.06}
function idleArm(Q){Q.pose(0,0.85,0.75);Q.pose(1,0.85,0.75)}
function wave(Q,t){Q.pose(0,2.6+0.25*Math.sin(t*9),0.4)}
function walk(Q,u,f=7,amp=1){Q.g.position.y=0.03*Math.abs(Math.sin(u*f))*amp;Q.pose(0,0.5+0.35*Math.sin(u*f)*amp,0.9);Q.pose(1,0.5-0.35*Math.sin(u*f)*amp,0.9)}

const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(2.2,2.3,5.4),V(0,0.95,0),V(1.8,2.1,4.8),V(0,0.95,0),'dark',36],
 hook2:[V(1.9,2.1,7.0),V(-0.2,1.3,-0.3),V(1.6,2.0,6.4),V(-0.2,1.3,-0.3),'dark',38],
 title:[V(3.8,3.6,6.6),V(-0.4,0.9,-0.6),V(3.2,3.2,5.8),V(-0.4,0.9,-0.6),'cream',40],
 kids:[V(0.2,3.0,6.6),V(-1.1,0.9,0.1),V(-0.3,2.8,6.0),V(-1.1,0.9,0.1),'sky',42],
 award:[V(0,1.5,3.4),V(0,1.25,0),V(0,1.48,3.0),V(0,1.25,0),'lav',34],
 groups:[V(0,1.8,6.9),V(0,1.35,0),V(0,1.75,6.4),V(0,1.35,0),'rose',36],
 draw:[V(2.4,2.3,4.9),V(-0.1,1.0,0),V(2.0,2.1,4.4),V(-0.1,1.0,0),'mint',38],
 watch:[V(-1.4,2.2,5.6),V(1.0,1.15,-1.6),V(-1.0,2.1,5.0),V(1.2,1.15,-1.6),'gray',42],
 predict:[V(-1.8,2.1,5.0),V(0,1.0,0),V(-1.5,2.0,4.5),V(0,1.0,0),'sky',38],
 result:[V(0,2.0,8.8),V(0,1.15,0),V(0,1.9,8.2),V(0,1.15,0),'mint',36],
 quality:[V(0,1.9,7.0),V(0,1.25,0),V(0,1.85,6.4),V(0,1.25,0),'cream',38],
 why:[V(2.0,2.1,5.0),V(0,1.0,0),V(1.7,2.0,4.5),V(0,1.0,0),'lav',38],
 but:[V(-1.0,2.1,7.2),V(0.2,1.15,-0.3),V(-0.8,2.0,6.6),V(0.2,1.15,-0.3),'gray',40],
 end:[V(0,1.9,5.0),V(0,0.95,0),V(0,1.7,4.2),V(0,0.95,0),'dark',38],
};
const camAt=(p,l,f)=>{camera.position.copy(p);camera.lookAt(l);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld()};

function update(id,u,t,s){
 if(!certDrawn)drawCert();
 const L={};const len=s.len;
 // reset
 set.visible=true;st.visible=false;st2.visible=false;qd.visible=false;clock.visible=false;sw.visible=false;
 for(const C of [C0,C1,C2]){C.g.visible=false;C.g.rotation.set(0,0,0);C.g.scale.setScalar(1)}
 for(const Q of [...KS,...ST,E,O]){Q.g.visible=false;Q.head.rotation.set(0,0,0);Q.g.rotation.set(0,0,0);Q.g.position.y=0;Q.pose(0,0.3,0.4);Q.pose(1,0.3,0.4);if(Q.chair)Q.chair.visible=false}
 T0.visible=true;T1.visible=true;P0.m.position.x=0;paint(P0,GOOD,0);paint(P1,GOOD,0);paint(P2,POOR,0);
 const tag=(k,txt,cls,w,at,sc=1)=>{L[k]=[txt,cls,w,eout((u-at)/0.22),0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,until=1e9)=>{L[k]=[txt,'',w,u<until?eout((u-at)/0.2):0,0,back((u-at)/0.3),true]};
 const head=Q=>wpos(Q.head);
 const k0Draw=(prog,on=1)=>{seat(K0,0,-0.42);drawArm(K0,t,on);paint(P0,GOOD,prog)};

 if(id==='hook'){k0Draw(clamp(u/4.5)*0.8);
  C0.g.visible=true;C0.g.position.set(0,1.6+0.05*Math.sin(t*2),0.15);C0.g.rotation.y=0.4*Math.sin(t*1.2);C0.g.scale.setScalar(1.1*Math.max(0.001,back((u-0.5)/0.4)));
  tag('a','ご褒美で','',V(-0.75,1.6,0.15),1.4);tag('b','やる気UP？','y',V(0.8,1.6,0.15),2.2,1.1)}
 if(id==='hook2'){
  if(u<3.0){seat(K0,0.3,-0.42);idleArm(K0);K0.head.rotation.y=-0.5;paint(P0,GOOD,0.1);
   E.g.visible=true;E.g.position.set(-0.85,0,-0.6);E.g.rotation.y=PI-0.4;E.pose(0,1.25,0.3);E.head.rotation.z=0.3;
   C0.g.visible=true;const e=wpos(E.arms[0].hand);C0.g.position.copy(e).add(V(0.05,0.05,0.1));C0.g.rotation.y=-0.3;C0.g.scale.setScalar(0.8*Math.max(0.001,back((u-0.3)/0.3)));
   bub('b','上手に描いたら\n賞状だよ',head(E).add(V(0.2,-0.45,0.4)),0.4)}
  else{set.visible=false;st2.visible=true;camAt(V(0,1.7,6.6),V(0,1.1,0),34);
   const H=[17.4,8.6];bars2.forEach((b,i)=>b.scale.set(1,H[i]*BH*Math.max(0.001,back((u-3.2-i*0.9)/0.6))+0.001,1));
   L.n0=['ほかの子','',V(-0.5,0.1+17.4*BH+0.32,0.3),eout((u-3.5)/0.25),0,back((u-3.5)/0.35)];
   L.n1=['約束された子','red',V(0.5,0.1+8.6*BH+0.32,0.3),eout((u-4.4)/0.25),0,back((u-4.4)/0.35)];
   L.h=['半分','y',V(0.5,0.1+17.4*BH+0.1,0.3),eout((u-5.3)/0.2),0,1.3*back((u-5.3)/0.3)];
   L.c=['自由時間に絵を描いた時間','',V(0,-0.25,0.4),eout((u-3.3)/0.25),0,back((u-3.3)/0.35)]}}
 if(id==='title'){k0Draw(0.5,0.6);seat(KS[1],-2.5,-0.07);drawArm(KS[1],t,1,1);seat(KS[2],-1.9,-0.07);idleArm(KS[2]);KS[2].head.rotation.y=-0.4;paint(P1,GOOD,0.6);
  tag('t','Lepper, Greene & Nisbett (1973)','',V(-0.6,1.75,0.2),0.3)}
 if(id==='kids'){seat(K0,-0.3,-0.42);drawArm(K0,t,1,0);seat(KS[1],0.3,-0.42);drawArm(KS[1],t,1,2);paint(P0,GOOD,0.4+u*0.05);
  seat(KS[2],-2.5,-0.07);drawArm(KS[2],t,1,1);seat(KS[3],-1.9,-0.07);drawArm(KS[3],t,1,3);paint(P1,GOOD,0.5+u*0.04);paint(P2,GOOD,0.3+u*0.05);
  P0.m.position.x=-0.3;
  tag('a','自由時間に\nよく絵を描く子','teal',V(-1.1,1.75,-0.2),1.2);tag('b','3〜5歳　51人','y',V(-1.1,0.05,1.2),3.6,1.1)}
 if(id==='award'){set.visible=false;T0.visible=false;T1.visible=false;
  C0.g.visible=true;C0.g.position.set(0,1.25,0);C0.g.scale.setScalar(1.5*Math.max(0.001,back((u-0.1)/0.45)));C0.g.rotation.y=0.25*Math.sin(t*0.9);C0.g.rotation.x=-0.08;C0.st.rotation.z=t*0.6;
  tag('s','金の星','y',V(-0.6,1.42,0.3),1.0);tag('r','赤いリボン','red',V(0.05,1.0,0.3),1.9)}
 if(id==='groups'){set.visible=false;T0.visible=false;T1.visible=false;
  ST.forEach((Q,i)=>{Q.g.visible=true;Q.g.position.set(BARX[i],0,0);Q.g.rotation.y=PI/2;idleArm(Q);Q.pose(0,0.25,0.3);Q.pose(1,0.25,0.3)});
  const a1=1.7,a2=4.6,a3=7.4;
  L.g1=['① 先に約束','red',V(-0.85,2.05,0),eout((u-a1)/0.2),0,1.05*back((u-a1)/0.3)];
  L.g2=['② 後から突然','teal',V(0,2.05,0),eout((u-a2)/0.2),0,1.05*back((u-a2)/0.3)];
  L.g3=['③ なし','',V(0.85,2.05,0),eout((u-a3)/0.2),0,1.05*back((u-a3)/0.3)];
  // ①: certificate shown up front, kid thinks about it
  C0.g.visible=u>a1;C0.g.position.set(-0.85,1.62,0.3);C0.g.scale.setScalar(0.7*Math.max(0.001,back((u-a1-0.3)/0.35)));C0.g.rotation.y=0.2*Math.sin(t);
  if(u>a1+0.6){L.p1=['描いたら\nあげるね','',V(-0.85,1.1,0.4),u<a2?eout((u-a1-0.6)/0.2):0,0,0.6*back((u-a1-0.6)/0.3),true]}
  // ②: certificate pops out of nowhere after drawing
  C1.g.visible=u>a2+1.4;C1.g.position.set(0,1.45+0.15*eout((u-a2-1.4)/0.4),0.35);C1.g.scale.setScalar(0.7*Math.max(0.001,back((u-a2-1.4)/0.35)));
  if(u>a2+1.6)tag('x','！','y',head(ST[1]).add(V(0.3,0.35,0)),a2+1.7,1.2);
  if(u>a1)ST[0].head.rotation.y=-0.25*eio((u-a1)/0.4)}
 if(id==='draw'){T1.visible=false;k0Draw(clamp(u/len));E.g.visible=true;E.g.position.set(1.15,0,-0.6);E.g.rotation.y=PI*0.85;E.head.rotation.z=0.25;
  clock.visible=true;clock.position.set(-0.8,1.45,-0.5);clock.scale.setScalar(0.6*Math.max(0.001,back((u-0.6)/0.4)));const f=clamp((u-1.2)/(len-1.6));hM.rotation.z=-f*PI*2;setSweep(Math.max(0.001,f));
  tag('m','6分','y',V(-0.8,0.95,-0.4),1.8,1.1)}
 if(id==='watch'){// free play: some kids drawing, some with blocks; observer behind the mirror
  seat(KS[1],-0.3,-0.42);drawArm(KS[1],t,1,2);paint(P0,GOOD,0.5);P0.m.position.x=-0.3;
  const B=KS[2];B.g.visible=true;B.g.position.set(-1.75,-0.02,-0.95);B.g.rotation.y=PI*0.9;B.pose(0,1.0+0.2*Math.sin(t*3),0.6);
  O.g.visible=true;O.g.position.set(WX,0,-3.2);O.g.rotation.y=PI/2;O.pose(0,1.2,1.1);O.head.rotation.y=-0.25+0.2*Math.sin(t*0.7);
  sw.visible=true;sw.position.copy(wpos(O.arms[0].hand)).add(V(0,0.05,0.08));swH.rotation.z=-t*PI*2/3;
  tag('c','1〜2週間後','',V(-1.4,2.15,-0.4),0.2);tag('m','マジックミラー','',V(WX,WY1+0.28,-2.3),3.6);
  tag('w','描いた時間を測る','teal',V(WX,WY0-0.25,-2.3),5.3)}
 if(id==='predict'){k0Draw(0.5+0.5*clamp(u/len));C0.g.visible=true;C0.g.position.set(-0.4,0.6,0.15);C0.g.rotation.set(-PI/2+0.1,0,0.3);
  K0.head.rotation.y=0.15*Math.sin(t*2);
  tag('a','賞状','y',V(-0.4,0.85,0.15),0.4);bub('b','もっと描く！',head(K0).add(V(0.55,0.3,0.2)),1.6);
  if(u>2.6)tag('q','？','',V(0.75,1.5,0),3.4,1.2)}
 if(id==='result'){set.visible=false;st.visible=true;
  const P=[[16.7,1.4,'何もなし\n17%',''],[18.1,3.4,'突然もらった\n18%','teal'],[8.6,6.8,'約束された\n9%','red']];
  bars.forEach((b,i)=>b.scale.set(1,P[i][0]*BH*Math.max(0.001,back((u-P[i][1])/0.6))+0.001,1));
  P.forEach(([v,at,nm,cl],i)=>{L['b'+i]=[nm,cl,V(BARX[i],0.1+v*BH+0.34,0.3),eout((u-at-0.3)/0.25),0,back((u-at-0.3)/0.35)]});
  tag('c','自由時間に絵を描いた時間','',V(0,-0.25,0.4),0.4);
  if(u>8.6)tag('h','約半分','y',V(0.85,0.1+17.4*BH+0.15,0.3),8.6,1.1)}
 if(id==='quality'){set.visible=false;T0.visible=false;T1.visible=false;qd.visible=true;
  QG.g.scale.setScalar(Math.max(0.001,back((u-0.2)/0.4)));QP.g.scale.setScalar(Math.max(0.001,back((u-0.8)/0.4)));
  tag('g','ほかの子','',V(-0.75,2.05,0.1),0.6);tag('p','約束された子','red',V(0.75,2.05,0.1),1.2);
  tag('gs','出来 2.7〜2.9','teal',V(-0.75,0.42,0.2),3.4,0.9);tag('ps','出来 2.2','red',V(0.75,0.42,0.2),3.8,0.9);
  tag('n','5段階で採点','',V(0,0.0,0.3),4.4,0.8)}
 if(id==='why'){seat(K0,0,-0.42);const k=clamp((u-3.0)/0.8);
  if(u<3.0)drawArm(K0,t,1);else{K0.pose(0,0.7,0.5);K0.pose(1,0.7,0.5);K0.head.rotation.z=0.5*eio(k);K0.g.rotation.z=0.12*eio(k)}
  paint(P0,GOOD,0.5);C0.g.visible=true;C0.g.position.set(0.45,0.6,0.1);C0.g.rotation.set(-PI/2+0.1,0,-0.2);
  L.a=['遊び','teal',V(-0.6,1.75,0),eout((u-0.4)/0.2)*(u<3.0?1:0.35),0,back((u-0.4)/0.3)];
  tag('b','仕事','red',V(0.6,1.75,0),3.0,1.2);
  tag('c','アンダーマイニング効果','y',V(0,0.05,1.0),5.0,1.0)}
 if(id==='but'){seat(K0,-0.3,-0.42);drawArm(K0,t,1);paint(P0,GOOD,0.9);P0.m.position.x=-0.3;
  E.g.visible=true;E.g.position.set(0.95,0,-0.9);E.g.rotation.y=-0.35;E.pose(1,2.5+0.15*Math.sin(t*6),0.5);E.head.rotation.z=0.15;
  bub('b','すごいね！',head(E).add(V(-0.3,0.1,0.4)),0.6);
  tag('u','ほめ言葉は\nやる気UPの研究も','teal',V(-0.6,1.95,0),2.0,0.9);
  tag('d','今も議論','y',V(0.2,0.05,1.0),5.6,1.0)}
 if(id==='end'||id==='cite'||id==='outro'){T1.visible=false;seat(K0,0,-0.42);idleArm(K0);K0.head.rotation.z=0.15;paint(P0,GOOD,0.35);
  C0.g.visible=true;C0.g.position.set(0.48,0.6,0.15);C0.g.rotation.set(-PI/2+0.05,0,-0.25);
  if(id==='end')tag('q','？','y',head(K0).add(V(0.5,0.25,0)),1.4,1.3)}
 return L;
}
return {SHOTS,update};
}
