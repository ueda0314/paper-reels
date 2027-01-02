// Milliman (1982) supermarket background music tempo -> EV普通充電（滞在時間）
import {kit,parkingSet} from '../_ev/common.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const P=kit(K);
// ---------- store interior
const st=new THREE.Group();scene.add(st);
const sh1=P.shelf(st,1.8,3);sh1.position.set(-0.95,0,-1.0);const sh2=P.shelf(st,1.8,7);sh2.position.set(0.95,0,-1.0);
// ceiling speaker
const spk=new THREE.Group();spk.position.set(0,2.35,-0.5);st.add(spk);
rbox(0.7,0.42,0.34,0.08,mat(0x2b2d42),V(0,0,0),spk);
const cone=mesh(new THREE.CylinderGeometry(0.15,0.15,0.04,32),mat(0x555b66,{metalness:.3}),V(0,0,0.18),spk);cone.rotation.x=Math.PI/2;
limb(V(0,0.2,0),V(0,0.7,0),0.03,mat(0x9aa0a6),spk);
// music notes
const noteT=P.textTex('♪',{w:256,h:256,size:200,fg:'#0f7a70'}),noteT2=P.textTex('♫',{w:256,h:256,size:200,fg:'#e63946'});
const notes=[];for(let i=0;i<10;i++){const n=P.plane(i%2?noteT2:noteT,0.45,0.45,st,V(0,2.6,-0.3));notes.push(n)}
function flow(rate,t,show=1){notes.forEach((n,i)=>{const ph=((t*rate+i/notes.length)%1);n.position.set(Math.sin(i*2.3)*1.5*ph,2.25-ph*0.7+Math.sin(ph*9+i)*0.1,-0.2+ph*0.8);
 n.material.opacity=show*Math.sin(Math.PI*ph);n.scale.setScalar(0.6+ph*0.6)})}
// shopper + cart
const shopper=person({shirt:0x457b9d,pants:0x3d405b,hair:0x3b2a20,seated:false,parent:st});
const ct=P.cart(st);
// register
const reg=new THREE.Group();reg.position.set(2.2,0,0.1);st.add(reg);
rbox(0.9,0.9,0.7,0.05,mat(0x3d405b),V(0,0.45,0),reg);rbox(0.5,0.3,0.4,0.05,mat(0x222222),V(0,1.05,0),reg);rbox(0.4,0.18,0.02,0.02,mat(0x06d6a0,{emissive:0x06d6a0,emissiveIntensity:.6}),V(0,1.12,0.21),reg);
function walkPose(Pp,t,sp){const s=Math.sin(t*sp);Pp.pose(0,0.9,0.4);Pp.pose(1,0.9,0.4);Pp.g.position.y=Math.abs(Math.cos(t*sp))*0.04}
function placeShopper(x,t,sp){shopper.g.position.set(x,0,0.55);shopper.g.rotation.y=Math.PI;// 右（+x）へ進む
 walkPose(shopper,t,sp);ct.g.position.set(x+0.95,0,0.55);ct.g.rotation.y=Math.PI}
// ---------- graph
const gr=new THREE.Group();scene.add(gr);
rbox(2.3,0.08,1.2,0.04,mat(0xffffff,{roughness:.6}),V(0,0.04,0),gr);
const bF=P.bar(gr,0.7,0.7,0xe76f51,-0.6),bS=P.bar(gr,0.7,0.7,0x0f7a70,0.6);bF.position.y=bS.position.y=0.08;
const FAST=12113,SLOW=16740,UH=1.55/SLOW;
// ---------- parking (bridge / end)
const pk=parkingSet(K,P);
const walker=person({shirt:0x2a9d8f,pants:0x3d405b,hair:0x1d1d1d,seated:false,parent:pk.g});
// battery gauge (above car)
const bat=new THREE.Group();bat.position.set(-1.15,1.65,0.75);pk.g.add(bat);
rbox(0.9,0.42,0.12,0.06,mat(0xffffff),V(0,0,0),bat);rbox(0.08,0.18,0.1,0.02,mat(0xffffff),V(0.5,0,0),bat);
const fill=rbox(0.78,0.3,0.13,0.04,mat(0x2ecc71,{emissive:0x2ecc71,emissiveIntensity:.3}),V(0,0,0.01),bat);
function setBat(k){fill.scale.x=Math.max(0.02,k);fill.position.x=-0.39+0.39*Math.max(0.02,k)}
// ---------- map (study): charger in the middle, shops around, 100m ring
const mp=new THREE.Group();scene.add(mp);
rbox(4,0.06,3.6,0.03,mat(0xdfe7d8,{roughness:.9}),V(0,0.03,0),mp);
rbox(4,0.065,0.4,0.02,mat(0x8d99ae),V(0,0.035,0.2),mp);rbox(0.4,0.065,3.6,0.02,mat(0x8d99ae),V(-0.5,0.036,0),mp);
const mch=P.charger(mp);mch.g.scale.setScalar(0.8);mch.g.position.set(0.1,0.06,0.65);
const ring=mesh(new THREE.TorusGeometry(1.1,0.03,8,96),mat(0x0f7a70,{emissive:0x0f7a70,emissiveIntensity:.4}),V(0.1,0.09,0.65),mp);ring.rotation.x=Math.PI/2;
const disc=mesh(new THREE.CircleGeometry(1.1,64),new THREE.MeshStandardMaterial({color:0x0f7a70,transparent:true,opacity:.12,depthWrite:false}),V(0.1,0.075,0.65),mp);disc.rotation.x=-Math.PI/2;disc.castShadow=false;
const SHOPS=[[-1.0,-0.2,0xffb4a2,1],[0.7,-0.25,0xbde0fe,1],[0.95,1.35,0xffe066,1],[-1.05,1.3,0xcdb4db,1],[-1.6,-1.3,0xdddddd,0],[1.6,-1.35,0xdddddd,0]];
const shops=SHOPS.map(([x,z,c,inn])=>{const g=new THREE.Group();g.position.set(x,0.06,z);mp.add(g);rbox(0.55,0.5,0.5,0.05,mat(c,{roughness:.7}),V(0,0.275,0),g);
 const ar=new THREE.Group();ar.position.set(0,0.95,0);g.add(ar);const am=mat(0x2a9d8f,{emissive:0x2a9d8f,emissiveIntensity:.3});
 mesh(new THREE.ConeGeometry(0.16,0.22,20),am,V(0,0.12,0),ar);rbox(0.1,0.22,0.1,0.02,am,V(0,-0.08,0),ar);return {g,ar,inn}});

const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0.4,1.6,10.4),V(0,1.05,-0.4),V(-0.2,1.6,9.6),V(0,1.05,-0.4),'dark',34],
 hook2:[V(0.3,1.3,8.6),V(0,0.55,0),V(-0.2,1.3,8.0),V(0,0.55,0),'dark',34],
 title:[V(1.6,1.8,10.4),V(0,1.0,-0.4),V(0.9,1.7,9.8),V(0,1.0,-0.4),'cream',34],
 setup:[V(0,1.6,10.0),V(0,1.05,-0.4),V(0,1.7,9.4),V(0,1.1,-0.4),'cream',34],
 measure:[V(0,1.7,10.2),V(0,1.0,0),V(0.6,1.7,10.0),V(0.6,1.0,0),'mint',34],
 predict:[V(-0.5,1.6,9.4),V(-0.4,1.05,0),V(0.1,1.6,9.0),V(0,1.05,0),'sky',34],
 result:[V(0,1.3,8.4),V(0,0.6,0),V(0,1.3,8.0),V(0,0.6,0),'sky',34],
 why:[V(-0.3,1.6,8.0),V(-0.2,1.05,-0.3),V(-0.5,1.6,7.4),V(-0.2,1.05,-0.3),'mint',34],
 but:[V(0,1.3,8.2),V(0,0.6,0),V(0.3,1.4,8.6),V(0,0.6,0),'gray',34],
 bridge:[V(0.9,2.2,10.6),V(-0.3,0.95,-0.4),V(0.3,2.0,9.8),V(-0.4,0.95,-0.4),'cream',34],
 study:[V(0,7.2,7.4),V(0,-0.2,0.25),V(0.3,6.8,7.0),V(0,-0.2,0.25),'mint',34],
 end:[V(0.3,1.8,9.4),V(-0.1,0.95,-0.5),V(0.6,2.4,11.6),V(-0.1,0.95,-0.6),'lav',34],
};
for(const k in SHOTS){SHOTS[k][1].y+=0.4;SHOTS[k][3].y+=0.4}// 3Dを見出しの下・字幕の上に収める
const ST=['hook','title','setup','measure','predict','why'],GR=['hook2','result','but'],PK=['bridge','end','cite','outro'];
const sc=(u,d,w=0.35)=>back((u-d)/w),op=(u,d,w=0.3)=>eout((u-d)/w);
function update0(id,u,t,s){
 st.visible=ST.includes(id);gr.visible=GR.includes(id);pk.g.visible=PK.includes(id);mp.visible=id==='study';
 const L={};
 // defaults
 shopper.g.visible=ct.g.visible=true;ct.items.forEach(it=>it.visible=false);reg.visible=false;flow(0.25,t,1);
 placeShopper(-0.6,0,0);shopper.pose(0,0.9,0.4);shopper.pose(1,0.9,0.4);
 if(id==='hook'){flow(0.35,t,1);shopper.g.visible=ct.g.visible=false;
  L.m=['♪ BGM','teal',V(0,1.85,-0.3),op(u,0.4),0,sc(u,0.4)];L.y=['売上','y',V(0,0.4,0.6),op(u,2.4),0,sc(u,2.4)]}
 if(id==='title'){flow(0.3,t,1);placeShopper(lerp(-2.6,-0.4,clamp(u/4.5)),t,7);
  L.t=['Milliman (1982)','',V(0,0.2,1.8),op(u,0.4),0,sc(u,0.4)]}
 if(id==='setup'){shopper.g.visible=ct.g.visible=false;
  const slow=Math.floor(Math.max(0,u-2.0)/1.3)%2===0;const k=u>2.0?1:0.6;flow(slow?0.16:0.6,t,k);
  L.w=['9週間','y',V(-0.9,0.4,0.6),op(u,0.5),0,sc(u,0.5)];
  L.s=['ゆっくりの曲','teal',V(0,1.4,0.3),u>2.0&&slow?1:0,0,1];L.f=['速い曲','red',V(0,1.4,0.3),u>2.0&&!slow?1:0,0,1]}
 if(id==='measure'){reg.visible=true;const x=lerp(-1.9,1.0,clamp(u/s.len));placeShopper(x,t,7);
  L.a=['歩く速さ','',wpos(shopper.head).add(V(0.7,0.1,0)),op(u,0.6),0,sc(u,0.6)];
  L.b=['その日の売上','y',V(2.2,1.6,0.1),op(u,2.6),0,sc(u,2.6)]}
 if(id==='predict'){const x=lerp(-1.4,0.4,clamp(u/s.len));placeShopper(x,t,7);flow(0.3,t,1);
  L.q=['BGM？ 聞いてないよ','',wpos(shopper.head).add(V(0.3,0.42,0)),op(u,0.8),0,sc(u,0.8),true]}
 if(id==='hook2'||id==='result'||id==='but'){
  const isR=id==='result';const kF=isR?eio((u-4.6)/1.2):1,kS=isR?eio((u-6.2)/1.6):1;
  bF.scale.y=Math.max(0.001,FAST*UH*kF);bS.scale.y=Math.max(0.001,SLOW*UH*kS);bF.visible=kF>0.002;bS.visible=kS>0.002;
  const dim=id==='but'?0.55:0;bF.children[0].material.color.set(0xe76f51).lerp(new THREE.Color(0xbbbbbb),dim);bS.children[0].material.color.set(0x0f7a70).lerp(new THREE.Color(0xbbbbbb),dim);
  L.lf=['速い曲の日','red',V(-0.6,0.35,0.45),isR?op(u,4.6):1,0,1];L.ls=['遅い曲の日','teal',V(0.6,0.35,0.45),isR?op(u,6.2):1,0,1];
  L.p=['＋38%','y',V(0.6,SLOW*UH+0.35,0.3),id==='hook2'?op(u,2.2):isR?op(u,8.3):1,0,id==='hook2'?sc(u,2.2):isR?sc(u,8.3):1];
  if(isR)L.w=['歩き方がゆっくりに','',V(0,1.2,0),op(u,1.6)*(1-op(u,4.4)),0,sc(u,1.6)];
  if(id==='hook2'||isR)L.n=['1日の売上（平均）','',V(-0.6,1.5,0.3),isR?op(u,5.0):op(u,1.0),0,1];
  if(id==='but'){L.b1=['1店舗','',V(-0.6,1.3,0.5),op(u,1.6),0,sc(u,1.6)];L.b2=['40年以上前','',V(0.6,1.25,0.5),op(u,2.6),0,sc(u,2.6)]}}
 if(id==='why'){flow(0.15,t,0.8);shopper.g.position.set(-0.7,0,0.45);shopper.g.rotation.y=Math.PI/2+0.9;// 棚の方を向く
  ct.g.position.set(0.3,0,0.6);ct.g.rotation.y=Math.PI;const grab=Math.sin(t*2.2);shopper.pose(0,1.4+0.4*grab,0.6);shopper.pose(1,0.2,0.3);
  const n=Math.floor(clamp((u-0.8)/5)*6);ct.items.forEach((it,i)=>it.visible=i<n);
  L.c=['棚の前にいる時間','',V(-0.2,2.1,0.3),op(u,0.5),0,sc(u,0.5)];L.d=['買う物が増える','y',V(0.3,1.45,0.6),op(u,3.6),0,sc(u,3.6)]}
 // ---------- parking
 if(pk.g.visible){pk.clk.set(0);setBat(0.25);walker.g.visible=false;pk.ch.led.material.emissiveIntensity=1;bat.visible=false;
  if(id==='bridge'){bat.visible=u>4.2;const k=clamp((u-4.2)/5.6);pk.clk.set(150*k);setBat(0.2+0.75*k);pk.ch.led.material.emissiveIntensity=0.6+0.5*Math.sin(t*6);
   walker.g.visible=u<4.2;const wk=clamp(u/3.6);walker.g.position.set(lerp(-0.5,0.2,wk),0,lerp(0.5,-0.9,wk));walker.g.rotation.y=-Math.PI/2+0.4;
   walkPose(walker,t,7);if(wk>=1)walker.g.visible=false;
   L.c=['普通充電','teal',V(0.2,1.75,0.25),op(u,2.0),0,sc(u,2.0)];L.t=['数十分〜数時間','y',V(0.9,1.45,0.5),op(u,4.6),0,sc(u,4.6)];
   L.m=['お店へ','',V(0,1.2,-0.9),op(u,7.6),0,sc(u,7.6)]}
  if(id==='end'||id==='cite'||id==='outro'){bat.visible=true;setBat(0.95);pk.clk.set(120);}}
 if(id==='study'){const on=op(u,3.6);ring.scale.setScalar(Math.max(0.001,sc(u,0.8,0.5)));disc.scale.setScalar(Math.max(0.001,sc(u,0.8,0.5)));
  shops.forEach((sp,i)=>{const k=sp.inn?sc(u,5.2+0.15*i):0;sp.ar.scale.setScalar(Math.max(0.001,k));sp.ar.visible=k>0.01;sp.ar.position.y=0.95+0.06*Math.sin(t*4+i)});
  L.r=['100m以内','teal',V(1.25,0.2,0.65),op(u,1.6),0,sc(u,1.6)];L.p=['売上 約3%増','y',V(0.1,1.0,0.0),op(u,5.6),0,sc(u,5.6)];
  L.l=['最近は普通充電が中心','',V(0.1,0.2,-1.7),op(u,7.4),0,sc(u,7.4)]}
 return L;
}
// 台本を速く・短くしたので、元の長さに合わせてアニメの時間を伸び縮みさせる
const ORIG={"hook": 5.076, "hook2": 5.875, "title": 4.815, "setup": 7.898, "measure": 5.146, "predict": 7.791, "result": 10.255, "why": 8.058, "but": 4.517, "bridge": 10.949, "study": 10.266, "end": 4.037};
function update(id,u,t,s){const L0=ORIG[id];if(!L0)return update0(id,u,t,s);return update0(id,u*L0/s.len,t,Object.assign({},s,{len:L0}))}
return {SHOTS,update};
}
