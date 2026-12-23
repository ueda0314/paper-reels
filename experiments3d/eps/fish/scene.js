// Kohda et al. (2019) mirror mark test in cleaner wrasse (Labroides dimidiatus). 1 unit = 10 cm in the tank
import {Reflector} from 'three/addons/objects/Reflector.js';
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const sm=(a,b,u)=>eio((u-a)/(b-a));
// ---------- fish (faces -x locally, origin at body centre)
const keys=(tbl)=>s=>{for(let i=1;i<tbl.length;i++)if(s<=tbl[i][0]){const [a,x]=tbl[i-1],[b,y]=tbl[i];const k=(s-a)/(b-a);return lerp(x,y,k*k*(3-2*k)*.5+k*.5)}return tbl[tbl.length-1][1]};
const HH=keys([[0,0.004],[0.03,0.024],[0.1,0.05],[0.22,0.077],[0.4,0.092],[0.6,0.086],[0.8,0.06],[1,0.042]]);
const WW=keys([[0,0.004],[0.03,0.019],[0.1,0.036],[0.22,0.05],[0.4,0.054],[0.6,0.046],[0.8,0.027],[1,0.012]]);
const X0=-0.36,XL=0.62;
function skin(pal){ // u: snout->tail, v: around (0 top, .5 belly)
 const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H);
 const mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*clamp(k));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=x/W,yn=Math.cos(y/H*2*Math.PI);
  let col=yn>0?mix(pal.back0,pal.back1,(s-0.15)/0.5):mix(pal.belly0,pal.belly1,(s-0.3)/0.6);
  col=mix(col,yn>0?pal.belly1:col,0);
  const cen=lerp(0.12,0.05,s),hw=lerp(0.13,0.62,Math.pow(s,1.5))*pal.stripe;
  col=mix([18,20,34],col,(Math.abs(yn-cen)-hw)/0.05+0.5);
  const i=(y*W+x)*4;im.data[i]=col[0];im.data[i+1]=col[1];im.data[i+2]=col[2];im.data[i+3]=255}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const PAL={self:{back0:[196,190,150],back1:[70,165,235],belly0:[250,250,244],belly1:[160,215,250],stripe:1},
 other:{back0:[214,200,120],back1:[120,200,190],belly0:[250,250,235],belly1:[205,235,215],stripe:.62}};
const SKIN={self:skin(PAL.self),other:skin(PAL.other)};
const bodyGeo=(()=>{const N=72,M=36,p=[],uv=[],ix=[];for(let i=0;i<=N;i++){const s=i/N,h=HH(s),w=WW(s);for(let j=0;j<=M;j++){const a=j/M*2*Math.PI;p.push(X0+XL*s,h*Math.cos(a),w*Math.sin(a));uv.push(s,1-j/M)}}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g})();
function strip(pts0,pts1,n=24){ // flat fin between two poly-lines given as functions of k
 const p=[],ix=[];for(let i=0;i<=n;i++){const k=i/n;p.push(...pts0(k),...pts1(k))}for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const sx=s=>X0+XL*s;
const dorsal=strip(k=>{const s=lerp(.3,.93,k);return[sx(s),HH(s)-.006,0]},k=>{const s=lerp(.33,.97,k);return[sx(s),HH(Math.min(1,s))+.036*Math.min(1,k*5)*(1-.25*k),0]});
const anal=strip(k=>{const s=lerp(.58,.93,k);return[sx(s),-HH(s)+.006,0]},k=>{const s=lerp(.62,.97,k);return[sx(s),-HH(Math.min(1,s))-.032*Math.min(1,k*4)*(1-.25*k),0]});
const tailBlack=strip(k=>[sx(.98)+.17*k,.034+.02*k,0],k=>[sx(.98)+.17*k,-.034-.02*k,0]);
const tailUp=strip(k=>[sx(.98)+.165*k,.042+.05*k,.0],k=>[sx(.98)+.17*k,.034+.02*k,0]);
const tailDn=strip(k=>[sx(.98)+.165*k,-.042-.05*k,0],k=>[sx(.98)+.17*k,-.034-.02*k,0]);
function fish(parent,o={}){
 const g=new THREE.Group();g.rotation.order='YZX';(parent||scene).add(g);const F={g,bend:[]};
 const kind=o.kind||'self';const sk=new THREE.MeshStandardMaterial({map:SKIN[kind],roughness:.35});
 const blue=mat(kind==='self'?0x5fb4ee:0x9ad2bd,{side:THREE.DoubleSide}),blk=mat(0x14162a,{side:THREE.DoubleSide});
 for(const [ge,m] of [[bodyGeo,sk],[dorsal,blue],[anal,blue],[tailBlack,blk],[tailUp,blue],[tailDn,blue]]){const q=ge.clone();mesh(q,m,null,g);F.bend.push([q,ge.attributes.position.array])}
 for(const z of [-1,1]){const w=mesh(new THREE.SphereGeometry(.0165,20,14),mat(0xf6f3e6,{roughness:.2}),V(-.292,.014,.034*z),g);w.scale.z=.45;
  const b=mesh(new THREE.SphereGeometry(.0105,16,12),mat(0x05060c,{roughness:.1}),V(-.294,.014,.0405*z),g);b.scale.z=.4;
  const h=mesh(new THREE.SphereGeometry(.0032,8,8),mat(0xffffff,{emissive:0xffffff,emissiveIntensity:.8}),V(-.298,.019,.0445*z),g);h.castShadow=false}
 F.pec=[];for(const z of [-1,1]){const pv=new THREE.Group();pv.position.set(-.2,-.018,.046*z);g.add(pv);const e=mesh(new THREE.CircleGeometry(.05,20),new THREE.MeshStandardMaterial({color:0xdff1ff,transparent:true,opacity:.75,side:THREE.DoubleSide}),V(.045,0,0),pv);e.scale.set(1,.55,1);e.castShadow=false;F.pec.push([pv,z])}
 F.mark=mesh(new THREE.SphereGeometry(1,20,14),mat(0x7a3b12,{roughness:.5}),V(-.235,-.069,0),g);F.mark.scale.set(.03,.013,.02);F.mark.visible=!!o.mark;
 F.swim=(t,amp=1,f=7)=>{for(const [q,src] of F.bend){const a=q.attributes.position,arr=a.array;for(let i=0;i<arr.length;i+=3){const s=clamp((src[i]-X0)/.78,0,1);arr[i+2]=src[i+2]+amp*.05*s*s*Math.sin(t*f-s*3.2)}a.needsUpdate=true}
  for(const [pv,z] of F.pec)pv.rotation.set(0,-z*(.45+.4*Math.sin(t*9)),-.35)};
 F.set=(p,yaw=0,pitch=0,roll=0)=>{g.position.copy(p);g.rotation.set(roll,yaw,pitch)};
 F.throat=()=>{g.updateWorldMatrix(true,true);return wpos(F.mark)};
 F.swim(0);if(o.scale)g.scale.setScalar(o.scale);return F}
// ---------- tank (45 x 30 x 28 cm) with the mirror on the back wall
const tank=new THREE.Group();scene.add(tank);
const TW=4.5,TD=3,TH=2.9,SAND=.36,MZ=-TD/2+.04;
const glass=new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.1,roughness:.05,depthWrite:false});
const frame=mat(0x2f3e56,{roughness:.4});
rbox(TW+.1,.08,TD+.1,.03,frame,V(0,.04,0),tank);
for(const x of [-1,1]){const w=mesh(new THREE.BoxGeometry(.03,TH,TD),glass,V(x*TW/2,TH/2,0),tank);w.castShadow=false;for(const z of [-1,1])rbox(.07,TH,.07,.02,frame,V(x*TW/2,TH/2,z*TD/2),tank);rbox(.07,.07,TD,.02,frame,V(x*TW/2,TH,0),tank)}
for(const z of [-1,1])rbox(TW,.07,.07,.02,frame,V(0,TH,z*TD/2),tank);
{const w=mesh(new THREE.BoxGeometry(TW,TH,.02),glass,V(0,TH/2,TD/2),tank);w.castShadow=false}
const water=mesh(new THREE.PlaneGeometry(TW-.05,TD-.05),new THREE.MeshStandardMaterial({color:0x8fd6ff,transparent:true,opacity:.28,roughness:.05,side:THREE.DoubleSide,depthWrite:false}),V(0,TH-.22,0),tank);water.rotation.x=-Math.PI/2;water.castShadow=false;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
{const g=new THREE.PlaneGeometry(TW-.04,TD-.04,120,80),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setZ(i,.025*Math.sin(x*3.1+y*1.7)+.018*Math.sin(x*7-y*5)+.012*rnd())}g.computeVertexNormals();
 const s=mesh(g,mat(0xf1e2c0,{roughness:.95}),V(0,SAND,0),tank);s.rotation.x=-Math.PI/2;rbox(TW-.04,SAND-.08,TD-.04,.02,mat(0xe6d3aa,{roughness:.95}),V(0,.08+(SAND-.12)/2,0),tank);
 const gm=new THREE.InstancedMesh(new THREE.SphereGeometry(.022,8,6),mat(0xffffff,{roughness:.9}),260),m=new THREE.Matrix4();const cs=[0xfff4dc,0xe0c793,0xf7c9b6,0xcdb58a];
 for(let i=0;i<260;i++){const k=.6+rnd()*.9;m.compose(V((rnd()-.5)*(TW-.2),SAND+.02,(rnd()-.5)*(TD-.2)),new THREE.Quaternion(),V(k,k*.6,k));gm.setMatrixAt(i,m);gm.setColorAt(i,new THREE.Color(cs[i%4]))}gm.receiveShadow=true;tank.add(gm)}
const rockM=mat(0x8d8078,{roughness:.95,flatShading:true});
function rock(x,z,s,p){const g=new THREE.IcosahedronGeometry(1,2),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=V(a.getX(i),a.getY(i),a.getZ(i));const k=1+.13*Math.sin(v.x*5+v.y*3)+.1*Math.sin(v.z*6-v.y*4);a.setXYZ(i,v.x*k,v.y*k,v.z*k)}g.computeVertexNormals();const o=mesh(g,rockM,V(x,SAND+s*.32,z),p||tank);o.scale.set(s,s*.7,s*.8);return o}
rock(1.45,-.35,.5);rock(1.85,.15,.3);
const pipe=mesh(new THREE.CylinderGeometry(.2,.2,.8,32,1,true),mat(0xc9d2dc,{side:THREE.DoubleSide,roughness:.5}),V(-1.6,SAND+.2,.5),tank);pipe.rotation.set(0,.5,Math.PI/2);
function mirror(w,h,pos,parent){const r=new Reflector(new THREE.PlaneGeometry(w,h),{textureWidth:1080,textureHeight:1920,clipBias:.002,color:0xb9c4cc,multisample:4});r.position.copy(pos);parent.add(r);return r}
const MW=1.95,MH=1.95,MY=1.45; // drawn smaller than the real one (45 x 30 cm) so that its frame is visible
const mset=new THREE.Group();tank.add(mset);
const mir=mirror(MW,MH,V(0,MY,MZ),mset);const silver=mat(0xb9c3cc,{metalness:.75,roughness:.28});
for(const x of [-1,1])rbox(.09,MH+.18,.08,.02,silver,V(x*(MW/2+.045),MY,MZ),mset);for(const y of [-1,1])rbox(MW+.18,.09,.08,.02,silver,V(0,MY+y*(MH/2+.045),MZ),mset);
const cover=rbox(MW+.04,MH+.04,.03,.01,mat(0xfafafa,{roughness:.9}),V(0,MY,MZ+.05),mset);const coverY=cover.position.y;
const bubM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.55,roughness:.05});const bubs=[];for(let i=0;i<14;i++){const b=mesh(new THREE.SphereGeometry(.018+.012*rnd(),10,8),bubM,V(0,0,0),tank);b.castShadow=false;bubs.push([b,rnd(),rnd()])}
const puffs=[];for(let i=0;i<26;i++){const m=new THREE.MeshStandardMaterial({color:0xe8d6ae,transparent:true,opacity:0,roughness:1,depthWrite:false});const p=mesh(new THREE.SphereGeometry(.05,10,8),m,V(0,0,0),tank);p.castShadow=false;puffs.push([p,m,rnd(),rnd(),rnd()])}
const puff=(c,k)=>{puffs.forEach(([p,m,a,b,d])=>{const q=(k*1.6+a)%1;p.visible=k>0;p.position.set(c.x+(b-.5)*.5+q*.15,c.y+q*.28*d,c.z+(a-.5)*.3);p.scale.setScalar(.5+1.6*q);m.opacity=.5*(1-q)*clamp(k*6)})};
const A=fish(tank);          // the focal fish
// ring that points at the mark
const ring=mesh(new THREE.TorusGeometry(.07,.008,12,48),new THREE.MeshStandardMaterial({color:0xffe14d,emissive:0xffc400,emissiveIntensity:1}),V(0,0,0));ring.castShadow=false;ring.layers.set(1);camera.layers.enable(1); // layer 1 is not drawn in the mirror
// ---------- photos
const photos=new THREE.Group();tank.add(photos);
function photo(kind,x){const g=new THREE.Group();g.position.set(x,1.4,-1.1);photos.add(g);rbox(1.0,.62,.03,.01,mat(0xffffff,{roughness:.6}),V(0,0,0),g);rbox(.9,.52,.01,.005,mat(kind==='self'?0xcfe6f7:0xf6dfc6),V(0,0,.015),g);
 const f=fish(g,{kind});f.set(V(kind==='self'?-.02:.02,0,.025),kind==='self'?0:Math.PI);f.g.scale.set(1,1,.12);rbox(.02,.75,.02,.005,frame,V(0,-.65,-.01),g);return g}
const phO=photo('other',-.56),phS=photo('self',.56);
// ---------- 14 fish
const grid=new THREE.Group();scene.add(grid);const G14=[];for(let i=0;i<14;i++){const r=i<3?0:i<7?1:i<11?2:3,c=i<3?i-1:i<7?i-4.5:i<11?i-8.5:i-12;const f=fish(grid,{mark:true,scale:.62});f.home=V(c*.6,2.13-r*.45,0);G14.push(f)}
// ---------- big client fish (counter)
const reef=new THREE.Group();scene.add(reef);
{const s=mesh(new THREE.CircleGeometry(6,48),mat(0xf1e2c0,{roughness:.95}),V(0,.02,0),reef);s.rotation.x=-Math.PI/2;for(const [x,z,k] of [[-1.5,-1.4,.7],[1.5,-1.6,.9],[.3,-2.2,.6]])rock(x,z,k,reef);
 for(let i=0;i<9;i++){const x=(i-4)*.42,h=.35+.4*rnd();limb(V(x,.05,-1.5-.4*rnd()),V(x+.12*(rnd()-.5),h+.1,-1.6),.05,mat([0xff8fa3,0xffb35c,0xb48bea][i%3]),reef)}}
const big=new THREE.Group();reef.add(big);const bm=mat(0xf08a4b,{roughness:.45}),bf=mat(0xd96a2b,{side:THREE.DoubleSide});
{const b=mesh(new THREE.SphereGeometry(1,48,32),bm,V(0,0,0),big);b.scale.set(.82,.46,.24);const t=mesh(new THREE.ConeGeometry(.36,.5,4),bf,V(.95,0,0),big);t.rotation.z=Math.PI/2;t.scale.z=.12;
 const d=mesh(new THREE.SphereGeometry(1,32,16),bf,V(.1,.36,0),big);d.scale.set(.5,.22,.04);const v=mesh(new THREE.SphereGeometry(1,32,16),bf,V(.25,-.36,0),big);v.scale.set(.3,.18,.04);
 for(const z of [-1,1]){const e=mesh(new THREE.SphereGeometry(.075,20,16),mat(0xffffff,{roughness:.2}),V(-.52,.1,.165*z),big);e.scale.z=.5;const p=mesh(new THREE.SphereGeometry(.045,16,12),mat(0x111111,{roughness:.1}),V(-.53,.1,.2*z),big);p.scale.z=.4}
 const mo=mesh(new THREE.TorusGeometry(.05,.012,8,20,Math.PI),mat(0x9b3d14),V(-.74,-.08,.09),big);mo.rotation.set(0,-.7,Math.PI)}
const paras=[[-.2,-.05],[.12,.1],[.02,-.2],[.4,.02]].map(([x,y])=>{const p=mesh(new THREE.SphereGeometry(1,16,12),mat(0x7a3b12),V(x,y,.24*Math.sqrt(Math.max(0,1-(x/.82)**2-(y/.46)**2))),big);p.scale.set(.04,.025,.018);return p});
const B=fish(reef,{scale:.95});
// ---------- people in front of a standing mirror (hook2: toddler, end: adult)
const room=new THREE.Group();scene.add(room);
const RM=new THREE.Group();RM.position.set(-1.05,0,0);RM.rotation.y=Math.PI/2;room.add(RM);
const rm=mirror(1.5,2.5,V(0,1.4,.03),RM);const wood=mat(0x9c6b3f,{roughness:.6});
rbox(1.7,2.7,.05,.02,wood,V(0,1.4,-.01),RM);for(const x of [-1,1])rbox(.1,2.7,.1,.02,wood,V(x*.8,1.4,.03),RM);for(const y of [.1,2.7])rbox(1.7,.1,.1,.02,wood,V(0,y,.03),RM);
const kid=person({parent:room,pos:V(.25,0,0),seated:false,shirt:0xffb703,pants:0x4d7ea8,hair:0x3a2a1c});kid.g.scale.setScalar(.72);kid.head.scale.setScalar(1.35);
const kidMark=mesh(new THREE.SphereGeometry(1,16,12),mat(0xe0263c),V(-.352,-.02,0),kid.head);kidMark.scale.set(.02,.045,.045);
const ad=person({parent:room,pos:V(.3,0,0),seated:false,shirt:0x264653,pants:0x3d405b,hair:0x2b2118});

const F0=V(.1,1.45,-.75);
const SHOTS={
 hook:[V(1.5,2.1,3.1),V(.12,1.3,-1.1),V(1.2,1.8,2.7),V(.2,.62,-1.1),'dark',36],
 hook2:[V(4.5,2.4,2.5),V(-.55,1.12,0),V(4.1,2.3,2.2),V(-.6,1.12,0),'lav',36],
 title:[V(3.4,3.2,7.6),V(0,1.45,0),V(1.6,2.6,5.6),V(0,1.4,0),'sky',36],
 attack:[V(2.2,2.2,3.0),V(.05,1.42,-1),V(1.8,2.0,2.5),V(.05,1.42,-1),'mint',38],
 odd:[V(1.0,2.1,3.6),V(0,1.42,-1),V(.6,2.0,3.2),V(0,1.42,-1),'sky',38],
 mark:[V(-1.0,.95,1.8),V(-.05,1.47,0),V(-.75,.95,1.35),V(-.12,1.47,0),'cream',36],
 predict:[V(1.7,2.2,3.0),V(.12,1.35,-1.1),V(1.4,2.0,2.5),V(.14,1.35,-1.1),'lav',36],
 result:[V(.9,1.35,3.6),V(.05,.55,0),V(.6,1.2,3.0),V(0,.55,0),'rose',36],
 follow14:[V(0,1.6,7.4),V(0,1.5,0),V(0,1.55,6.8),V(0,1.5,0),'mint',36],
 photo:[V(.5,1.8,5.2),V(0,1.36,-1),V(.2,1.7,4.8),V(0,1.36,-1),'cream',38],
 counter:[V(-.6,1.7,7.0),V(.12,1.3,0),V(-.4,1.6,6.3),V(.12,1.3,0),'sky',36],
 end:[V(4.6,2.7,2.6),V(-.6,1.95,0),V(4.1,2.6,2.2),V(-.65,1.98,0),'dark',36],
 cite:[V(3.4,3.2,7.6),V(0,1.45,0),V(1.6,2.6,5.6),V(0,1.4,0),'sky',36],
};
const px=(x,y)=>V(x/540-1,1-y/960,.5).unproject(camera); // label at a screen position
const mirPt=p=>V(p.x,p.y,2*MZ-p.z); // where the reflection of p appears
// nose-up pose facing the mirror so that the throat is reflected
function showThroat(F,t,k=1,x=.1){F.set(V(x+.02*Math.sin(t*2),1.4+.025*Math.sin(t*3),-.85),-Math.PI/2+.12*Math.sin(t*1.7),-1.0*k+.08*Math.sin(t*2.3),0)}
const onMir=p=>{const c=camera.position,k=(MZ+.06-c.z)/(p.z-c.z);return c.clone().lerp(p,k)}; // the same screen point, on the glass
function scrape(F,u,x0,t,z=.15){ // rub the throat along the sand: stroke every 0.9 s
 const q=(u/.9)%1,x=x0+.32-.6*eio(q);const down=Math.sin(Math.PI*q);
 F.set(V(x,SAND+.2-.09*down,z),.05,.5-.2*q,.5+.15*Math.sin(t*20)*down);return down}
function update(id,u,t,s){
 const L={};const T=['hook','title','attack','odd','mark','predict','result','photo','cite','outro'].includes(id);
 tank.visible=T;grid.visible=id==='follow14';reef.visible=id==='counter';room.visible=id==='hook2'||id==='end';
 kid.g.visible=id==='hook2';ad.g.visible=id==='end';photos.visible=id==='photo';ring.visible=false;
 mset.visible=id!=='mark'&&id!=='photo';cover.visible=id==='title';cover.position.y=coverY;A.mark.visible=['hook','predict','result'].includes(id);
 puff(V(0,0,0),0);
 bubs.forEach(([b,a,c],i)=>{const q=(t*.22+a)%1;b.position.set(-1.9+.12*Math.sin(q*14+i)+.1*c,SAND+q*(TH-.25-SAND),-1.0+.15*c)});
 const tag=(k,txt,cls,w,at,bub=false,z=1)=>{L[k]=[txt,cls,w,eout((u-at)/.25),0,z*back((u-at)/.35),bub]};
 const aim=(p,at)=>{ring.visible=u>at;ring.position.copy(p);ring.quaternion.copy(camera.quaternion);ring.scale.setScalar(Math.max(.01,back((u-at)/.35))*(1+.08*Math.sin(t*7)))};
 if(id==='hook'){A.swim(t,.6,6);showThroat(A,t,1);aim(onMir(mirPt(A.throat())),1.2);
  if(u>2.5){ring.visible=false;const k=eio((u-2.5)/.7);if(k<1){const g=A.g;A.set(g.position.clone().lerp(V(.48,SAND+.2,-.85),k),lerp(g.rotation.y,.05,k),lerp(g.rotation.z,.5,k),.5*k)}else{A.swim(t,1,10);scrape(A,u-3.2,.16,t,-.85);const p=A.throat();puff(V(p.x,SAND+.03,p.z),(u-3.2)/2)}}}
 if(id==='hook2'){kid.pose(0,1.9,.75,-.12);kid.pose(1,.25,.4);kid.head.rotation.z=.05*Math.sin(t*2);
  tag('a','鏡の自分だとわかる','teal',px(540,1240),1.0,false,1.15)}
 if(id==='title'){A.swim(t,1);const a=t*.6;A.set(V(.1+.35*Math.cos(a),1.45+.1*Math.sin(t),.3*Math.sin(a)+.2),Math.atan2(.3*Math.cos(a),.35*Math.sin(a)));
  tag('t','ホンソメワケベラ','y',A.g.position.clone().add(V(0,.32,0)),.9,false,1.2)}
 if(id==='attack'){A.swim(t,1.4,13);const open=u<1.0?eio(u/1.0):1;cover.visible=open<1;cover.position.y=coverY+3*open;
  const h=u<1.3?0:Math.pow(Math.max(0,Math.sin((u-1.3)*5.2)),2);A.set(V(.0+.12*Math.sin(t*2.1),1.5+.08*Math.sin(t*3.1),lerp(-.72,MZ+.43,h)),-Math.PI/2+.25*Math.sin(t*2.1),0);
  if(h>.85)L.hit=['ガツン！','',V(.25,1.85,MZ),1,0,1.2]}
 if(id==='odd'){A.swim(t,1,9);const r=Math.PI*sm(1.9,3.2,u);const x=.38*Math.sin(u*1.25-.6),v=Math.cos(u*1.25-.6);const yaw=Math.PI/2+Math.PI/2*Math.tanh(-v*6)*-1;
  A.set(V(x,1.5+.06*Math.sin(t*2.4),-.95),v>0?Math.PI-(1-Math.tanh(v*6))*Math.PI/2:(1-Math.tanh(-v*6))*Math.PI/2,0,r);
  if(u>4.1)tag('a','逆さ泳ぎ','y',V(x,1.9,-.95),4.1,false,1.2)}
 if(id==='mark'){A.swim(t,.15,3);A.set(V(.05,1.5+.015*Math.sin(t*1.5),0),.0,-.35,-.55);const at=2.2;A.mark.visible=u>at;const k=back((u-at)/.4);A.mark.scale.set(.03*k+.0001,.013*k+.0001,.02*k+.0001);
  if(u>at)aim(A.throat(),at+.2);tag('a','茶色い印','red',A.throat().add(V(-.02,-.2,.1)),at+.3)}
 else A.mark.scale.set(.03,.013,.02);
 if(id==='predict'){A.swim(t,.6,6);const o=eio(u/.8);cover.visible=o<1;cover.position.y=coverY+3*o;showThroat(A,t,.9*sm(.8,1.6,u));const m=mirPt(A.g.position);
  if(u>2.0)tag('a','別の魚？','',V(m.x+.12,m.y+.38,m.z),2.0,true)}
 if(id==='result'){const st=1.0,en=5.7;A.swim(t,1,10);
  if(u<st){A.set(V(lerp(.1,.52,eio(u)),lerp(.95,SAND+.2,eio(u)),lerp(-.85,.15,eio(u))),lerp(-Math.PI/2,.05,eio(u)),lerp(-.8,.5,eio(u)),.5*eio(u))}
  else if(u<en){const d=scrape(A,u-st,.2,t);const p=A.throat();puff(V(p.x,SAND+.03,p.z),(u-st)/2);}
  else{const k=eio((u-en)/.9);cover.visible=true;cover.position.y=coverY+3*(1-k);A.set(V(lerp(.0,.05+.25*Math.sin(t*.9),k),lerp(SAND+.2,.7,k),lerp(.15,0,k)),.15*Math.sin(t*.9),.3*(1-k),.5*(1-k))}
  if(u<en+.1){tag('a','こすった 〇〇〇\nこすらず ×','',px(540,620),1.4,false,1.15)}
  else tag('b','鏡なし：4匹中0匹','teal',px(540,620),en+.4,false,1.15)}
 if(id==='follow14'){G14.forEach((f,i)=>{f.swim(t+i*.37,1,9);const q=Math.sin(t*3+i);f.set(f.home.clone().add(V(.02*q,.015*Math.cos(t*2+i),0)),0,.12*q,.2);
   const at=2.3+i*.11;if(u>at)L['o'+i]=['〇','y',f.home.clone().add(V(0,.16,0)),1,0,.55*back((u-at)/.3)]})}
 if(id==='photo'){const sw=sm(4.6,5.6,u);A.swim(t,1.3,sw>.5?6:13);const h=Math.pow(Math.max(0,Math.sin(u*6)),2)*(1-sw)*(u>.8?1:0);
  const x=lerp(-.5,.56,sw);A.set(V(x+.08*Math.sin(t*2),1.42+.05*Math.sin(t*3),lerp(lerp(-.35,-.72,h),-.3,sw)),-Math.PI/2+.2*Math.sin(t*2)+.35*sw,0);
  if(h>.85)L.hit=['ガツン！','',V(-.5,.95,-.8),1,0,1];
  tag('a','知らない魚\n5分で約20回','red',V(-.56,2.02,-1.1),2.5,false,.9);tag('b','自分\n5分で約1回','teal',V(.56,2.02,-1.1),6.2,false,.9)}
 if(id==='counter'){big.position.set(.15,1.45+.03*Math.sin(t*1.3),0);big.rotation.z=.03*Math.sin(t);
  B.swim(t,1,10);const n=Math.min(3,Math.floor(u/1.5)),k=eio((u%1.5)/.6);const P=i=>{const p=paras[Math.min(3,Math.max(0,i))].position;return V(p.x,p.y,p.z).add(big.position)};
  const p=P(n-1).lerp(P(n),n?k:1);const nib=.03*Math.sin(t*16);B.set(p.add(V(.2,-.05,.32+nib)),-.95,-.1);paras.forEach((q,i)=>q.visible=!(i<n||(i===n&&u%1.5>1.25)));
  tag('a','寄生虫','red',V(-.55,.86,.3),1.5);if(u>3.3)delete L.a;tag('b','印を寄生虫だと思った？','',px(540,1250),3.4,false,1.05)}
 if(id==='end'){const k=sm(.6,1.5,u);ad.pose(0,lerp(.2,1.75,k),lerp(.3,2.0,k),-.18*k);ad.pose(1,.12,.25);ad.head.rotation.z=.04*Math.sin(t*1.5);ad.head.rotation.x=.1*Math.sin(t*1.1);
  if(u>2.4)tag('a','これは、自分？','',V(-2.3,2.5,0),2.4,true)}
 if(id==='cite'||id==='outro'){A.swim(t,1);showThroat(A,t,.5)}
 return L}
return {SHOTS,update};
}
