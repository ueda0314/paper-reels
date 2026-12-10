// Iyengar & Lepper (2000) jam study + Scheibehenne et al. (2010) meta-analysis
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,person}=K;
const JC=[0xc1121f,0x7b2cbf,0xf4a261,0xe76f51,0x9d0208,0xffb703,0x6a994e,0xd00000,0x8338ec,0xfb8500,0x780000,0xe9c46a,
 0xbc4749,0x5a189a,0xf77f00,0xa7c957,0xdc2f02,0x3c096c,0xffba08,0x6f1d1b,0xe85d04,0x9e2a2b,0xb5838d,0xf48c06];
const glass=c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.25,metalness:0,clearcoat:1,clearcoatRoughness:.15});
const lidM=mat(0xf1faee,{roughness:.4}),checkM=mat(0xe63946,{roughness:.5});
function jar(parent,x,y,z,c,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 mesh(new THREE.CylinderGeometry(0.04,0.042,0.09,24),glass(c),V(0,0.045,0),g);
 mesh(new THREE.CylinderGeometry(0.043,0.043,0.022,24),lidM,V(0,0.1,0),g);
 const cl=mesh(new THREE.CylinderGeometry(0.05,0.05,0.004,24),checkM,V(0,0.113,0),g);
 mesh(new THREE.BoxGeometry(0.002,0.05,0.06),mat(0xfffbe6),V(0.042,0.045,0),g).rotation.y=0;
 return g}
const woodM=mat(0xb08968,{roughness:.7}),clothM=mat(0xffffff,{roughness:.8}),legM=mat(0x3d405b);
function table(parent,n,pos){const g=new THREE.Group();g.position.copy(pos);parent.add(g);
 rbox(0.55,0.05,1.5,0.02,woodM,V(0,0.53,0),g);rbox(0.57,0.38,1.52,0.02,clothM,V(0.0,0.36,0),g);
 for(const [a,b] of [[-0.22,-0.68],[0.22,-0.68],[-0.22,0.68],[0.22,0.68]])rbox(0.04,0.5,0.04,0.01,legM,V(a,0.25,b),g);
 const J=new THREE.Group();g.add(J);const jars=[];
 if(n===24){rbox(0.16,0.1,1.42,0.02,woodM,V(-0.17,0.6,0),g);rbox(0.16,0.05,1.42,0.02,woodM,V(0,0.575,0),g);
  for(let r=0;r<3;r++)for(let c=0;c<8;c++)jars.push(jar(J,-0.17+0.17*r,0.65-0.05*r-(r==2?0.0:0),-0.6+c*0.171,JC[r*8+c]))}
 else for(let c=0;c<6;c++)jars.push(jar(J,0.0,0.555,-0.5+c*0.2,JC[[0,2,7,11,15,22][c]],1.15));
 return {g,jars}}
// ---- store ----
const store=new THREE.Group();scene.add(store);
const T24=table(store,24,V(0,0,0)),T6=table(store,6,V(0,0,0));
// shelves behind
const shelfM=mat(0xe9edf2,{roughness:.6});
for(const z of [-2.2,0,2.2]){const s=new THREE.Group();s.position.set(-2.4,0,z);store.add(s);rbox(0.5,2.0,2.0,0.03,shelfM,V(0,1.0,0),s);
 for(let r=0;r<4;r++)for(let c=0;c<9;c++){const h=0.16+((r*7+c*3)%4)*0.05;rbox(0.3,h,0.17,0.03,mat([0xf4a261,0x2a9d8f,0xe76f51,0x8ab17d,0x457b9d,0xe9c46a][(r+c+Math.abs(z|0))%6],{roughness:.5}),V(0.12,0.3+r*0.45+h/2,-0.85+c*0.21),s)}}
// sign
const sign=rbox(0.04,0.28,0.9,0.03,mat(0xffe14d),V(-0.35,1.55,0),store);
const clerk=person({parent:store,seated:false,shirt:0xe63946,hair:0x222222,pos:V(-0.6,0,0.35),rotY:Math.PI});clerk.g.scale.setScalar(0.6);
const shopper=person({parent:store,seated:false,shirt:0x2a9d8f,hair:0x6b4226,pos:V(0.6,0,0),rotY:0});shopper.g.scale.setScalar(0.6);
const SH=shopper.head;
// passers-by
const pcols=[0x8d99ae,0xb5838d,0x6d6875,0x9c6644,0x84a59d,0xa3b18a,0x457b9d,0xe9c46a];
const walkers=pcols.map((c,i)=>{const P=person({parent:store,seated:false,shirt:c,hair:[0x222222,0x6b4226,0x111111,0x8b5a2b][i%4]});P.g.scale.setScalar(0.6);P.g.visible=false;return P});
// ---- compare set: two tables + purchaser figures ----
const cmp=new THREE.Group();scene.add(cmp);
const C24=table(cmp,24,V(-1.4,0,0)),C6=table(cmp,6,V(0.35,0,0));
const mini=(parent,x,z,col)=>{const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);const m=mat(col);
 mesh(new THREE.CapsuleGeometry(0.05,0.08,5,10),m,V(0,0.1,0),g);mesh(new THREE.SphereGeometry(0.05,14,10),m,V(0,0.24,0),g);
 rbox(0.06,0.07,0.08,0.01,mat(0xf4a261),V(0,0.08,0.07),g);return g};
const buy24=[],buy6=[];
for(let i=0;i<4;i++)buy24.push(mini(cmp,-0.92,-0.3+i*0.2,0xe63946));
for(let i=0;i<31;i++){const r=Math.floor(i/6),c=i%6;buy6.push(mini(cmp,0.82+r*0.11,-0.45+c*0.18,0x2a9d8f))}
// ---- bars ----
const st=new THREE.Group();scene.add(st);
rbox(2.4,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),st);
const bA=new THREE.Group();bA.position.set(-0.55,0.1,0);st.add(bA);const bAm=mat(0xe63946);rbox(0.6,1,0.6,0.08,bAm,V(0,0.5,0),bA);
const bB=new THREE.Group();bB.position.set(0.55,0.1,0);st.add(bB);const bBm=mat(0x2a9d8f);rbox(0.6,1,0.6,0.08,bBm,V(0,0.5,0),bB);
const jA=jar(st,-0.55,0.1,0.48,0xc1121f,2.2),jB=jar(st,0.55,0.1,0.48,0xf4a261,2.2);
// ---- forest of 50 studies ----
const fo=new THREE.Group();fo.position.set(0,1.1,0);scene.add(fo);
rbox(5.4,2.4,0.08,0.04,mat(0xffffff,{roughness:.7}),V(0,0,-0.2),fo);
const zeroM=new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffd23f,emissiveIntensity:0});
const zero=rbox(5.0,0.035,0.06,0.01,zeroM,V(0,0,0),fo);
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const D=[];for(let i=0;i<50;i++){const g=(rnd()+rnd()+rnd()-1.5)*1.25;D.push(g)}
const mean=D.reduce((a,b)=>a+b,0)/50;for(let i=0;i<50;i++)D[i]-=mean;
const posM=mat(0xe63946),negM=mat(0x2a9d8f);
const studs=D.map((d,i)=>{const g=new THREE.Group();g.position.set(-2.45+i*0.1,0,0);fo.add(g);const m=mesh(new THREE.BoxGeometry(0.07,1,0.07),d>0?posM:negM,V(0,0,0),g);return {g,m,d}});
function forest(u,k){studs.forEach((s,i)=>{const q=back((u-0.4-i*0.03)/0.35);const h=Math.max(0.001,Math.abs(s.d)*0.6*Math.max(0,q)*k);s.m.scale.y=h;s.m.position.y=Math.sign(s.d)*h/2})}
const SHOTS={
 hook:[V(1.5,1.05,-2.0),V(-0.05,0.7,0.1),V(1.25,0.98,-1.7),V(-0.05,0.7,0.1),'dark',40],
 hook2:[V(4.8,3.4,0),V(-0.45,0.5,0),V(4.5,3.2,0),V(-0.45,0.5,0),'dark',40],
 title:[V(4.6,2.6,2.6),V(-0.6,0.9,0),V(4.0,2.3,2.2),V(-0.6,0.9,0),'cream',38],
 setup:[V(1.5,1.3,0.4),V(-0.05,0.62,0),V(1.4,1.2,-0.3),V(-0.05,0.62,0),'cream',42],
 stop:[V(0,1.9,6.6),V(0,0.95,0),V(0,1.8,6.0),V(0,0.95,0),'sky',36],
 predict:[V(2.2,1.3,1.6),V(0,0.8,0),V(1.9,1.2,1.3),V(0,0.8,0),'lav',40],
 result:[V(0,1.9,6.6),V(0,0.95,0),V(0,1.8,6.0),V(0,0.95,0),'mint',36],
 why:[V(3.4,1.5,-2.6),V(0.3,1.0,0.3),V(3.6,1.55,-2.0),V(0.4,1.0,0.7),'rose',40],
 twist:[V(0,1.3,7.0),V(0,1.0,0),V(0,1.2,6.4),V(0,1.0,0),'dark',40],
 retry:[V(4.8,3.4,0),V(-0.45,0.5,0),V(4.5,3.2,0),V(-0.45,0.5,0),'sky',40],
 now:[V(-1.0,1.4,6.4),V(0,1.0,0),V(1.0,1.35,6.2),V(0,1.0,0),'lav',40],
 end:[V(1.25,0.98,-1.7),V(-0.05,0.7,0.1),V(1.5,1.05,-2.0),V(-0.05,0.7,0.1),'dark',40],
 cite:[V(4.6,2.6,2.6),V(-0.6,0.9,0),V(4.4,2.5,2.4),V(-0.6,0.9,0),'cream',38],
};
const spot=new THREE.SpotLight(0xffffff,0,7,0.45,0.6);spot.position.set(1.2,3.6,0.6);spot.target=T24.g;store.add(spot);
function setStore(n){T24.g.visible=n===24;T6.g.visible=n===6}
function update(id,u,t,s){
 const L={};const vis={store:['hook','title','setup','predict','why','end','cite','outro'],cmp:['hook2','retry'],st:['stop','result'],fo:['twist','now']};
 store.visible=vis.store.includes(id);cmp.visible=vis.cmp.includes(id);st.visible=vis.st.includes(id);fo.visible=vis.fo.includes(id);
 spot.intensity=0;setStore(24);walkers.forEach(w=>w.g.visible=false);
 shopper.g.visible=true;shopper.g.position.set(0.6,0,0);shopper.g.rotation.y=0;shopper.pose(0,0.15,0.2);shopper.pose(1,0.15,0.2);SH.rotation.set(0,0,0);
 clerk.pose(0,0.15,0.2);clerk.pose(1,0.15,0.2);
 const scan=(a=0.45,f=1.6)=>{SH.rotation.y=a*Math.sin(t*f);SH.rotation.z=0.08*Math.sin(t*2.3)};
 if(id==='hook'||id==='end'){spot.intensity=28;scan();shopper.pose(0,0.6,1.6);
  L.q=['？','y',wpos(SH).add(V(0,0.32,0)),id==='hook'?1:eout((u-0.4)/0.3),0,id==='hook'?1:back((u-0.4)/0.35)];
  if(id==='hook')L.n=['24種類','red',V(-0.1,0.95,-0.55),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)]}
 if(id==='hook2'||id==='retry'){const r=id==='retry';
  L.a=['24種類','red',V(-1.05,0.35,0.6),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)];
  L.b=['6種類','teal',V(0.65,0.35,0.65),eout((u-(r?0.6:3.4))/0.3),0,back((u-(r?0.6:3.4))/0.35)];
  buy24.forEach((g,i)=>{const q=r?0:back((u-1.8-0.15*i)/0.3);g.scale.setScalar(Math.max(0.001,q));g.visible=!r});
  buy6.forEach((g,i)=>{const q=r?0:back((u-3.6-0.04*i)/0.3);g.scale.setScalar(Math.max(0.001,q));g.visible=!r});
  if(!r){L.c=['買った 4人','red',V(-0.92,0.5,-0.75),eout((u-2.0)/0.3),0,back((u-2.0)/0.35)];
   L.d=['買った 31人','teal',V(1.15,0.45,0),eout((u-4.6)/0.3),0,back((u-4.6)/0.35)]}
  else{L.g=['ドイツの高級スーパーで再現','',V(1.4,0.0,0),eout((u-0.2)/0.3),0,back((u-0.2)/0.35)];
   L.e=['＝ 差なし','y',V(-0.1,0.75,0),eout((u-2.4)/0.3),0,back((u-2.4)/0.35)]}}
 if(id==='title'){L.t=['Iyengar & Lepper (2000)','',V(0.6,0.15,0.6),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)];
  shopper.g.position.x=lerp(1.6,0.6,eout(u/2));scan(0.25,1)}
 if(id==='setup'){const six=u>3.2;setStore(six?6:24);shopper.g.visible=false;
  const j=(six?T6:T24).jars;j.forEach((g,i)=>{const q=back((u-(six?3.2:0.2)-i*0.025)/0.3);g.scale.setScalar(Math.max(0.001,q)*(six?1.15:1))});
  L.a=[six?'6種類':'24種類',six?'teal':'red',V(0.4,0.35,0),eout((u-(six?3.3:0.4))/0.25),0,back((u-(six?3.3:0.4))/0.35)];
  L.c=['試食コーナー','y',V(-0.35,1.55,0),eout((u-1.5)/0.3)*(six?0:1),0,back((u-1.5)/0.35)]}
 else{T24.jars.forEach(g=>g.scale.setScalar(1));T6.jars.forEach(g=>g.scale.setScalar(1.15))}
 const bars=(a,b,ta,tb,la,lb,clsA,clsB)=>{const A=a*back((u-ta)/0.6)+0.001,B=b*back((u-tb)/0.6)+0.001;bA.scale.set(1,A,1);bB.scale.set(1,B,1);
  jA.position.y=0.1+A;jB.position.y=0.1+B;jA.position.z=jB.position.z=0;jA.position.x=-0.55;jB.position.x=0.55;
  L.a=[la,clsA,V(-0.55,A+0.35,0.4),eout((u-ta-0.2)/0.3),0,back((u-ta-0.2)/0.35)];
  L.b=[lb,clsB,V(0.55,B+0.35,0.4),eout((u-tb-0.2)/0.3),0,back((u-tb-0.2)/0.35)]};
 if(id==='stop'){bAm.color.set(0xe63946);bBm.color.set(0x2a9d8f);bars(1.2,0.8,1.3,2.8,'24種類\n立ち寄り60%','6種類\n40%','red','teal')}
 if(id==='result'){bars(0.12,1.2,2.4,4.4,'24種類\n購入3%','6種類\n購入30%','red','teal');
  L.n=['立ち寄った人のうち','',V(0,-0.2,0.5),eout((u-1.2)/0.3),0,1]}
 if(id==='predict'){scan(0.3,1.2);shopper.pose(0,u>1?1.1:0.15,u>1?0.5:0.2);
  L.a=['好みの味が見つかる！','',wpos(SH).add(V(0,0.28,0.1)),eout((u-0.8)/0.2),0,back((u-0.8)/0.3),true];
  L.b=['多いほど売れる？','y',V(-0.1,0.4,0.5),eout((u-2.6)/0.3),0,back((u-2.6)/0.35)]}
 if(id==='why'){spot.intensity=18;const leave=clamp((u-3.0)/2.2);
  if(u<3){scan(0.55,2.4);shopper.pose(0,0.7,1.4)}else{shopper.g.rotation.y=-Math.PI/2*eout((u-3)/0.5);shopper.g.position.z=lerp(0,1.8,eio(leave));shopper.g.position.y=0.03*Math.abs(Math.sin(u*7))}
  L.a=['うーん…','',wpos(SH).add(V(0,0.28,0)),eout((u-0.4)/0.2)*(u<2.8?1:0),0,back((u-0.4)/0.3),true];
  L.b=['…やめとこ','',wpos(SH).add(V(0,0.28,0)),eout((u-3.0)/0.2),0,back((u-3.0)/0.3),true]}
 if(id==='twist'||id==='now'){const tw=id==='twist';forest(tw?u:9,1);
  zeroM.emissiveIntensity=tw?(u>3.0?1.4*eout((u-3)/0.4):0):0.6;
  if(tw){L.a=['50の実験','y',V(0,0.95,0.2),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)];
   L.b=['平均 ≒ 0','y',V(0,-0.25,0.3),eout((u-5.4)/0.3),0,back((u-5.4)/0.35)]}
  else{L.c=['選べなくなった研究','red',V(-0.7,0.75,0.3),eout((u-0.8)/0.3),0,back((u-0.8)/0.35)];
   L.d=['多いほうが売れた研究','teal',V(0.7,-0.7,0.3),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)]}}
 if(id==='cite'||id==='outro')scan(0.3,1);
 return L;
}
return {SHOTS,update,BG:{}};
}
