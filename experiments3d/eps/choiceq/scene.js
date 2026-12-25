// Johansson et al. (2005) 選択盲 — 「見ている人が試されていた」型。
// hook で見せた2枚 (A,B) を、recall では2枚とも別の顔 (C,D) に変えておき、twist で並べて明かす。
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
// ---------- 顔写真（イラスト） ----------
function portrait(o){
 const c=document.createElement('canvas');c.width=552;c.height=768;const g=c.getContext('2d');g.scale(1.2,1.2);
 if(o.gray)g.filter='grayscale(1)';
 const el=(x,y,a,b,f,r=0,s=0,e=PI*2)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,s,e);g.fill()};
 const path=(f,d)=>{g.fillStyle=f;g.fill(new Path2D(d))};
 const line=(col,w,d)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d))};
 const bg=g.createLinearGradient(0,0,0,640);bg.addColorStop(0,o.bg[0]);bg.addColorStop(1,o.bg[1]);g.fillStyle=bg;g.fillRect(0,0,460,640);
 const skin='#ffdcc2',shade='#f0bd9d',H=o.hair,HD=o.hairD;
 // うしろ髪
 if(o.style==='bob')path(H,'M230 95 C95 95 75 220 82 330 C84 400 100 430 130 440 L330 440 C360 430 376 400 378 330 C385 220 365 95 230 95Z');
 if(o.style==='long')path(H,'M230 90 C90 90 78 230 80 340 C82 450 66 520 92 570 L368 570 C394 520 378 450 380 340 C382 230 370 90 230 90Z');
 if(o.style==='wavy')path(H,'M230 88 C110 80 70 190 86 260 C40 300 62 350 78 378 C40 430 70 500 120 520 L340 520 C390 500 420 430 382 378 C398 350 420 300 374 260 C390 190 350 80 230 88Z');
 if(o.style==='bun'){el(230,78,66,58,H);line(HD,5,'M190 70 Q230 45 270 72');path(H,'M230 100 C120 100 96 190 100 290 L360 290 C364 190 340 100 230 100Z')}
 // 首・服
 path(shade,'M188 400 L188 500 Q230 540 272 500 L272 400Z');
 path(o.top,'M40 640 C45 545 110 520 178 500 Q230 550 282 500 C350 520 415 545 420 640Z');
 if(o.neck==='collar'){path('#ffffff','M178 498 L230 560 L196 590 L160 512Z');path('#ffffff','M282 498 L230 560 L264 590 L300 512Z')}
 if(o.neck==='round')line(o.topD,10,'M172 503 Q230 566 288 503');
 // 耳・顔
 for(const x of [112,348])el(x,300,20,30,skin);
 path(skin,'M230 150 C140 150 112 220 116 300 C120 380 175 440 230 442 C285 440 340 380 344 300 C348 220 320 150 230 150Z');
 // 前髪
 if(o.style==='bob')path(H,'M104 285 C98 160 160 118 230 118 C300 118 362 160 356 285 C346 262 344 250 338 238 Q230 214 122 238 C116 250 114 262 104 285Z');
 if(o.style==='long')path(H,'M100 330 C92 160 160 112 236 112 C310 112 368 160 360 330 C350 270 330 225 268 168 C215 225 130 235 100 330Z');
 if(o.style==='wavy')path(H,'M98 310 C88 160 160 108 236 108 C312 108 372 160 362 310 C352 262 338 220 316 200 C250 226 190 206 178 176 C150 206 112 240 98 310Z');
 if(o.style==='bun')path(H,'M104 262 C100 160 160 112 230 112 C300 112 360 160 356 262 C340 205 300 172 230 168 C160 172 120 205 104 262Z');
 // まゆ・目・鼻・口
 for(const s of [-1,1]){const x=230+s*52;
  line(HD,8,`M${x-24} ${254-(s<0?0:o.arch)} Q${x} ${240-o.arch} ${x+24} ${254-(s<0?o.arch:0)}`);
  el(x,300,24,o.eye??19,'#fff');el(x,301,15,o.eye??17,o.iris);el(x,301,8,9,'#17120f');el(x+5,294,4.5,5,'#fff');
  line('#2a1c16',6,`M${x-26} 297 Q${x} ${270-(o.eye??19)*0.1} ${x+26} 297`);
  el(230+s*78,348,24,14,'rgba(255,130,120,.35)')}
 line('#dfa283',6,'M226 330 Q220 354 234 356');
 if(o.smile){path('#fff','M192 380 Q230 392 268 380 Q230 428 192 380Z');line('#c4484a',7,'M190 379 Q230 392 270 379 Q230 430 190 379')}
 else line('#c4484a',8,'M202 392 Q230 '+(o.mouth??402)+' 258 392');
 if(o.freckle)for(const [x,y] of [[160,336],[176,344],[168,354],[286,344],[300,336],[294,354]])el(x,y,3.5,3.5,'#cf8f6b');
 if(o.glasses){for(const x of [178,282]){g.strokeStyle='#4a2c2a';g.lineWidth=7;g.beginPath();g.ellipse(x,302,40,34,0,0,PI*2);g.stroke()}line('#4a2c2a',7,'M218 298 Q230 290 242 298')}
 if(o.ear)for(const x of [106,354]){line('#8a6100',5,`M${x} 324 L${x} 344`);el(x,360,18,18,'#8a6100');el(x,360,14,14,'#ffc933');el(x-5,355,4,4,'#fff')}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const BL=['#cfe1f3','#a9c6e2'],PK=['#f8dfcf','#eec3a8'],GR=['#dcdcdc','#bdbdbd'];
const F={
 A:{style:'bob',hair:'#3a2620',hairD:'#241612',bg:BL,top:'#3f6fa8',topD:'#2f5686',neck:'round',iris:'#5b3a26',arch:0,mouth:404},
 C:{style:'long',hair:'#3d2a22',hairD:'#241612',bg:BL,top:'#3f7f8a',neck:'collar',iris:'#5b3a26',arch:6,smile:true},
 B:{style:'wavy',hair:'#b9783f',hairD:'#8a5427',bg:PK,top:'#c2607a',topD:'#9f4a62',neck:'round',iris:'#3f6b52',arch:6,smile:true},
 D:{style:'bun',hair:'#b57a45',hairD:'#8a5427',bg:PK,top:'#b5566a',neck:'collar',iris:'#4a5f7a',arch:2,mouth:404,freckle:true},
 E:{gray:1,style:'bob',hair:'#2e2e2e',hairD:'#1c1c1c',bg:GR,top:'#777777',topD:'#5c5c5c',neck:'round',iris:'#444',arch:0,mouth:398},
 G:{gray:1,style:'bun',hair:'#7d7d7d',hairD:'#4a4a4a',bg:['#a8a8a8','#8a8a8a'],top:'#5f5f5f',neck:'collar',iris:'#555',arch:5,smile:true,ear:true}};
const TEX={};for(const k in F)TEX[k]=portrait(F[k]);
// 写真は local +x を向く
const CARDS=new THREE.Group();scene.add(CARDS);
function card(k){const g=new THREE.Group();CARDS.add(g);const frameM=mat(0xffffff,{roughness:.5});
 rbox(0.025,0.74,0.54,0.012,frameM,V(0,0,0),g);rbox(0.02,0.7,0.5,0.01,mat(0x7a1f2b),V(-0.006,0,0),g);
 const ph=mesh(new THREE.PlaneGeometry(0.48,0.668),new THREE.MeshStandardMaterial({map:TEX[k],roughness:.7}),V(0.0135,0,0),g);ph.rotation.y=PI/2;ph.castShadow=false;
 return {g,frameM}}
const CC={};for(const k in F)CC[k]=card(k);
const put=(k,p,ry=0,rz=0,s=1)=>{const g=CC[k].g;g.position.copy(p);g.rotation.set(0,ry,rz);g.scale.setScalar(Math.max(s,0.001));g.visible=s>0.002};
const front=(k,x,y,s=1,tilt=0,z=0)=>{put(k,V(x,y,z),-PI/2,0,s);CC[k].g.rotation.set(0,-PI/2+tilt,0)};
const ring=(k,on)=>{const m=CC[k].frameM;m.color.set(on>0?0x2a9d8f:0xffffff);m.emissive.set(0x2a9d8f);m.emissiveIntensity=on*0.8};
// ---------- 見る人に選んでもらう台 ----------
const stage=new THREE.Group();scene.add(stage);
rbox(3.2,0.12,0.9,0.05,mat(0xc68b59,{roughness:.7}),V(0,0.53,0),stage);rbox(2.9,0.5,0.7,0.05,mat(0x8f5f3a),V(0,0.25,0),stage);
// ---------- 実験室 ----------
const room=new THREE.Group();scene.add(room);const TOP=0.98;
const wood=mat(0xc68b59,{roughness:.7}),legM=mat(0x3d405b),seatM=mat(0xe9c46a);
rbox(1.3,0.08,1.5,0.03,wood,V(0,TOP-0.04,0),room);
for(const a of [-0.55,0.55])for(const b of [-0.65,0.65])rbox(0.07,TOP-0.08,0.07,0.02,legM,V(a,(TOP-0.08)/2,b),room);
function chair(P){rbox(0.6,0.08,0.6,0.04,seatM,V(0.05,0.66,0),P.g);rbox(0.08,0.7,0.6,0.04,seatM,V(0.42,1.05,0),P.g);for(const a of [-0.2,0.3])for(const b of [-0.25,0.25])rbox(0.05,0.62,0.05,0.02,legM,V(a,0.31,b),P.g)}
function face(Q,brow){Q.brows=[];for(const z of [-0.12,0.12]){const b=mesh(new THREE.CapsuleGeometry(0.014,0.075,4,8),mat(brow),V(-0.335,0.15,z),Q.head);b.rotation.x=PI/2+(z>0?0.12:-0.12);Q.brows.push(b)}
 Q.mouth=mesh(new THREE.SphereGeometry(0.05,20,12),mat(0x8c3b3b,{roughness:.5}),V(-0.325,-0.14,0),Q.head);
 mesh(new THREE.SphereGeometry(0.035,16,12),Q.headM,V(-0.36,-0.04,0),Q.head);
 for(const z of [-1,1])mesh(new THREE.SphereGeometry(0.075,16,12),Q.headM,V(0.02,-0.02,0.355*z),Q.head).scale.set(0.8,1.1,0.45)}
const say=(Q,t,k=1)=>Q.mouth.scale.set(0.3,0.25+k*0.6*Math.abs(Math.sin(t*11)*Math.sin(t*4.3+1)),1-0.25*k*Math.abs(Math.sin(t*7)));
const S=person({parent:room,shirt:0x2a9d8f,pants:0x3d405b,hair:0x3a2a1a,pos:V(1.25,0,0)});chair(S);face(S,0x3a2a1a);
const X=person({parent:room,shirt:0xf1f1f1,pants:0x52576b,hair:0x222222,glasses:true,pos:V(-1.25,0,0),rotY:PI});chair(X);face(X,0x222222);
// ---------- 354回のすり替え = 354枚 ----------
const wall=new THREE.Group();scene.add(wall);const N=[];const COL=18,cg=new THREE.BoxGeometry(0.1,0.13,0.02);
for(let i=0;i<354;i++){const m=mat(0x9aa5b1,{roughness:.5});const r=Math.floor(i/COL),c=i%COL;const o=mesh(cg,m,V((c-(COL-1)/2)*0.132,2.9-r*0.158-(i>=46?0.0:0),0),wall);N.push({o,m,p:o.position.clone(),r,c})}
wall.scale.setScalar(0.66);wall.position.y=-0.17;
const c0=new THREE.Color(0x9aa5b1),c1=new THREE.Color(0x0f7a70);
const UP=TOP+0.4,HELD=V(0.5,1.36,0.42),HRY=-1.72;

const FR=[V(0,1.42,5.0),V(0,1.32,0)],LAB=[V(3.4,2.75,2.9),V(0.15,1.55,0)];
const SHOTS={
 hook:[V(0,1.5,5.1),V(0,1.32,0),V(0,1.47,4.7),V(0,1.32,0),'dark',30],
 keep:[V(0,1.47,4.7),V(0,1.32,0),V(0,1.45,4.6),V(0,1.32,0),'dark',30],
 task:[V(3.6,2.9,3.9),V(-0.05,1.45,0),V(3.3,2.75,3.5),V(-0.05,1.45,0),'cream',40],
 swap:[V(3.0,3.5,2.9),V(-0.2,1.35,0),V(2.8,3.35,2.6),V(-0.2,1.35,0),'rose',40],
 ask:[V(3.2,2.7,3.4),V(-0.15,1.5,0),V(3.0,2.6,3.1),V(-0.15,1.5,0),'cream',42],
 predict:[V(-1.5,2.2,3.6),V(0.55,1.72,0.1),V(-1.3,2.15,3.3),V(0.55,1.72,0.1),'sky',38],
 result:[V(0,1.45,6.2),V(0,1.45,0),V(0,1.45,5.9),V(0,1.45,0),'mint',36],
 reason:[V(-1.4,2.1,3.4),V(0.5,1.7,0.1),V(-1.2,2.05,3.1),V(0.5,1.7,0.1),'lav',38],
 recall:[V(0,1.5,5.1),V(0,1.32,0),V(0,1.45,4.6),V(0,1.32,0),'dark',30],
 twist:[V(0,1.45,4.6),V(0,1.32,0),V(0,1.45,4.6),V(0,1.32,0),'dark',30],
 end:[V(0,1.45,4.6),V(0,1.32,0),V(0,1.45,4.5),V(0,1.32,0),'dark',30],
};
const on=(u,a)=>[eout((u-a)/0.2),0,back((u-a)/0.3)];
const lab=(t,c,p,a,u,k=1)=>{const o=on(u,a);o[2]*=k;return [t,c,p,...o]};
const bub=(t,Q,a,u,off=V(0,0.45,0))=>[t,'',wpos(Q.head).add(off),...on(u,a),true];
const X0=0.36,Y0=1.17,S0=1.18;
function pair(l,r,u,first){ // 台の上に2枚。最初から見えていて、軽くはずむ
 const b=k=>first?0.05*Math.max(0,Math.sin((u-0.1-k*0.18)/0.35*PI))*(u-0.1-k*0.18<0.35?1:0):0;
 front(l,-X0,Y0+b(0),S0,0.06*Math.sin(u*1.6));front(r,X0,Y0+b(1),S0,0.06*Math.sin(u*1.6+1.5))}

function update(id,u,t,s){
 const L={},D=s.dur,tail=['cite','outro'].includes(id);
 const isStage=['hook','keep','recall','twist','end'].includes(id)||tail,isRoom=['task','swap','ask','predict','reason'].includes(id);
 stage.visible=isStage;room.visible=isRoom;wall.visible=id==='result';
 for(const k in CC){CC[k].g.visible=false;ring(k,0)}
 S.g.visible=X.g.visible=true;
 for(const Q of [S,X]){Q.pose(0,0.5,1.0);Q.pose(1,0.5,1.0);Q.head.rotation.set(0,0,0);Q.mouth.scale.set(0.3,0.25,1);Q.brows.forEach(b=>b.position.y=0.15)}
 if(id==='hook'||id==='keep'){pair('A','B',u,id==='hook');
  L.a=['左','',V(-X0,0.6,0.3),1,0,1.5];L.b=['右','',V(X0,0.6,0.3),1,0,1.5];
  if(id==='hook'){const p=a=>1.5+0.5*Math.sin(clamp((u-a)/0.35)*PI);L.a[5]=p(2.75);L.b[5]=p(3.35)}}
 if(id==='task'){put('E',V(-0.1,UP,0.32));put('G',V(-0.1,UP,-0.32));const at=D*0.72;const k=eout((u-at)/0.3);
  X.head.rotation.z=0.05*Math.sin(t*2);
  if(k>0){S.pose(0,lerp(0.5,1.45,k),lerp(1.0,0.1,k));ring('E',k);S.head.rotation.y=0.15*k;L.p=bub('こっち',S,at,u,V(-0.3,0.42,0.2))}}
 if(id==='swap'){
  const a=eio((u-0.15)/0.45),b=eio((u-0.7)/0.6),c=eio((u-1.4)/0.6),d=eio((u-1.7)/0.8),e=eio((u-2.6)/0.6);
  put('E',V(lerp(-0.1,-0.45,b),lerp(UP,TOP+0.03,a)-0.6*c,0.32*(1-b*0.4)),0,-PI/2*a);
  put('G',V(lerp(lerp(-0.1,-0.45,b),0.42,d),lerp(lerp(UP,TOP+0.045,a),UP+0.03,e),lerp(-0.32,0,d)),lerp(0,-0.9,e),-PI/2*a*(1-e));
  if(c>0.95)CC.E.g.visible=false;ring('E',u<0.35?1:0);
  const r=eout((u-0.4)/0.4)*(1-eout((u-2.8)/0.4));for(const i of [0,1])X.pose(i,lerp(0.5,1.3,r),lerp(1,0.4,r));
  L.x=lab('選んだ方は隠す','teal',V(-0.45,TOP+0.42,0.55),1.5,u);L.x[3]*=1-eout((u-2.6)/0.2);
  L.y=lab('選ばなかった方','red',V(0.42,UP+0.58,0.1),2.8,u)}
 if(id==='ask'){put('G',V(0.42,UP+0.03,0),-0.9);say(X,t,u<D?1:0);X.head.rotation.z=0.06*Math.sin(t*3);L.q=bub('なぜ この人を？',X,1.2,u,V(1.05,0.0,-0.3))}
 if(id==='predict'||id==='reason'){X.g.visible=false;S.pose(0,1.2,0.75);S.pose(1,1.2,0.75);put('G',HELD,HRY,0.1)}
 if(id==='predict'){if(u>2.4){S.head.rotation.y=0.16*Math.sin((u-2.4)*7)*Math.exp(-(u-2.4)*0.8);S.brows.forEach(b=>b.position.y=0.19)}
  L.b=bub('この人じゃない！',S,2.6,u,V(-0.95,0.05,0.2))}
 if(id==='result'){const k=eio((u-4.4)/0.5);
  N.forEach((n,i)=>{const h=i<46;const ap=back((u-0.2-n.r*0.09-n.c*0.015)/0.3);n.o.scale.setScalar(Math.max(0.001,ap)*(1+(h?0.12*k:0)));
   n.o.position.set(n.p.x,n.p.y-(h?0:0.0)+(h?0.13*k:0),h?0.12*k:0);n.m.color.copy(c0).lerp(c1,h?k:0)});
  L.a=lab('すり替え 354回','',V(0,1.13,0.3),2.0,u,1.6);L.a[3]*=1-eout((u-4.3)/0.2);
  L.b=lab('その場で気づいた 46回（13%）','teal',V(0,1.98,0.3),4.6,u,1.15)}
 if(id==='reason'){say(S,t,u>1.6&&u<D?1:0);S.head.rotation.z=0.06*Math.sin(t*2.4);
  L.b=bub('イヤリングがいい',S,1.8,u,V(-0.95,0.05,0.2));
  L.n=lab('選んだ顔には なし','red',V(0.5,0.86,0.6),2.8,u)}
 if(id==='recall'){pair('C','D',u,false);L.a=['左','',V(-X0,0.6,0.3),1,0,1.5];L.b=['右','',V(X0,0.6,0.3),1,0,1.5]}
 if(id==='twist'||id==='end'||tail){const k=id==='twist'?eio((u-1.3)/0.6):1;
  const sc=lerp(S0,0.78,k),y2=lerp(Y0,0.93,k);
  front('C',lerp(-X0,-0.17,k),y2,sc,0,0.05);front('D',lerp(X0,0.37,k),y2,sc,0,0.05);
  const j=id==='twist'?back((u-1.95)/0.45):1;if(!tail){front('A',-0.17,1.54,0.78*j,0,0);front('B',0.37,1.54,0.78*j,0,0)};
  if(!tail){L.a=['最初','teal',V(-0.53,1.54,0.1),id==='twist'?eout((u-2.1)/0.2):1,0,1.15];L.b=['さっき','red',V(-0.53,0.93,0.1),id==='twist'?eout((u-2.1)/0.2):1,0,1.15]}}
 return L;
}
return {SHOTS,update};
}
