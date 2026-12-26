// 料理当てクイズの追加部品と、共通の進行（ふた・問いかけ・正解・カメラ）。各話は「どの場面で何を動かすか」だけを書く
//   import parts from '../../food_parts.js';  const F=parts(K);
//   return F.quiz({rank:65, items:[...], shots:{m1:['Q','cream'],...}, stages:[[['m1','m2'],グループ,(id,u,t,s)=>{...}],...], dish:{g,B,up}})
import food from './food.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;const F=food(K);const Col=F.col=c=>new THREE.Color(c);
F.now=0;F.at=id=>F.START[id]==null?99:F.now-F.START[id];  // その場面が始まってからの秒（前なら負）
F.disk=(r,R)=>{const a=r()*6.283,d=R*Math.sqrt(r());return[d*Math.cos(a),d*Math.sin(a),d]};
F.vlump=(rx,ry,rz,o,m={},p,parent)=>mesh(F.lumpGeo(rx,ry,rz,o),F.wet(0xffffff,{vertexColors:true,...m}),p||V(0,0,0),parent);
// 器の中にばらまく（R:広がり y:高さ H:山の高さ）
F.scatter=(parent,geo,m,n,{R=.55,y=.3,H=0,flat=false,cols,s=[.8,.4],seed=1,x=0,z=0,...opts}={})=>F.rain(parent,geo,m,n,(i,r)=>{const [a,b,d]=F.disk(r,R);return{p:V(x+a,y+H*(1-(d/R)**2)*(.35+.65*r()),z+b),r:flat?[(r()-.5)*.35,r()*6.283,(r()-.5)*.35]:[r()*3,r()*6.283,r()*3],s:s[0]+s[1]*r(),c:cols?cols[i%cols.length]:null}},{seed,...opts});
F.powder=(parent,n,cols,o={})=>F.scatter(parent,F.lumpGeo(.015,.011,.015,{amp:.2,freq:2,detail:1}),mat(0xffffff,{roughness:1}),n,{cols,s:[.42,.5],h:1.5,fall:.33,spread:.05,...o});
// 鉢の中の粉の山。at(u): 降って積もる
F.flour=(parent,cols=[0xffffff,0xfbf5e6],pc=0xfaf4e4,n=1300)=>{const g=F.group(parent);const rn=F.rain(g,F.lumpGeo(.015,.011,.015,{amp:.2,freq:2,detail:1}),mat(0xffffff,{roughness:1}),n,(i,r)=>{const [x,z,d]=F.disk(r,.5),H=.12+.28*(i/n)*(1-d/.5);return{p:V(x,Math.max(.09,H),z),r:[r()*3,r()*3,0],s:.7+.9*r(),c:cols[i%cols.length]}},{t0:.2,dur:1.1,h:1.5,fall:.33,spread:.05,seed:3});
 const pile=mesh(F.lumpGeo(.5,.28,.5,{amp:.03,freq:6,detail:22}),mat(pc,{roughness:1}),V(0,.09,0),g);
 g.position.y=.05;g.scale.set(.88,.9,.88);g.at=u=>{rn.at(u);const k=clamp((u-.5)/1.1);pile.visible=k>.02;pile.scale.set(.7+.3*k,Math.max(.01,k),.7+.3*k)};return g};
// 水差しで注ぐ。at(u,t0,t1,y)
F.pour=(parent,c,{x=.1,z=0,side=1,w=1,op=1}={})=>{const j=F.jug(parent);j.scale.setScalar(1.35);const s=F.stream(parent,c);s.scale.x=s.scale.z=w;if(op<1){s.material.transparent=true;s.material.opacity=op}
 return{at:(u,t0,t1,y)=>{const q=eout((u-t0)/.35)*(1-eio((u-t1)/.35));j.visible=q>.01&&u>t0;j.position.set(side*lerp(1.9,x+.52,q),.95,z);j.rotation.y=side<0?Math.PI:0;j.rotation.z=1.35*clamp((q-.3)/.7);s.position.x=side*x;s.position.z=z;s.between(1.12,y,u>t0+.35&&u<t1?clamp((u-t0-.35)/.15):0)}}};
F.bubbles=(parent,n,c,R=.6)=>{const B=[...Array(n)].map((_,i)=>{const o=mesh(new THREE.SphereGeometry(.028,12,8),F.wet(c,{roughness:.1,transparent:true,opacity:.85}),V(0,0,0),parent);const a=i*2.1,d=R*Math.sqrt(((i*7)%n+1)/(n+1));o.userData={x:d*Math.cos(a),z:d*Math.sin(a),o:(i*.37)%1};return o});
 return(t,y,k,v=1.5)=>B.forEach(o=>{const d=o.userData,f=(t*v+d.o)%1;o.visible=k>.3&&f<.8;o.position.set(d.x,y,d.z);o.scale.setScalar((.4+1.1*f)*Math.min(1,k))})};
// まとめて落とす: list=[{o,p,r,t}]
F.drops=(list,u,o={})=>list.forEach((q,i)=>{q.o.userData.ry=q.r?.[1]||0;F.drop(q.o,u,q.t,q.p,{h:1.7,...o});if(q.r)q.o.rotation.set(...q.r)});
F.place=(o,p,r,t=0)=>({o,p,r,t});
// ---- 食材
F.leg=(parent,s=1,cooked=false)=>{const w=F.group(parent),g=F.group(w);g.scale.setScalar(s);const geo=F.lumpGeo(.3,.15,.18,{amp:.05,freq:2.4,seed:3,detail:24,col:(a,n)=>cooked?F.mix(0xe2b070,0xb9793a,clamp((n(3)-.35)*2)):F.mix(0xf3bfa2,0xe89a86,clamp((n(3)-.35)*2)).lerp(Col(0xfbe7c8),clamp((n(7,2)-.62)*4))});
 const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=lerp(1.12,.36,Math.pow(clamp((x+.3)/.62),1.25));p.setY(i,p.getY(i)*k);p.setZ(i,p.getZ(i)*k)}geo.computeVertexNormals();w.skin=F.wet(0xffffff,{vertexColors:true,roughness:.35,clearcoat:.7});mesh(geo,w.skin,V(0,.14,0),g);
 const bm=F.wet(0xfaf3e2,{roughness:.4});const b=mesh(new THREE.CylinderGeometry(.03,.034,.24,16),bm,V(.37,.14,0),g);b.rotation.z=Math.PI/2;for(const z of [-.028,.028])mesh(new THREE.SphereGeometry(.043,18,14),bm,V(.49,.14,z),g);return w};
F.potato=(parent,s=1,seed=1)=>{const w=F.group(parent);const o=F.vlump(.23,.16,.175,{amp:.07,freq:1.8,seed,detail:20,col:(a,n)=>F.mix(0xd2a868,0xb98a4c,n(4)).lerp(Col(0x7d5a30),clamp((n(9,3)-.74)*5))},{roughness:.7,clearcoat:.1},V(0,.15,0),w);o.scale.setScalar(s);return w};
F.chunkG=(kind,s=1,seed=1)=>({  // 角切りの形
 potato:()=>F.lumpGeo(.085*s,.075*s,.08*s,{box:.55,amp:.05,seed,detail:10,col:(a,n)=>F.mix(0xf7e3a0,0xeccf7c,n(4))}),
 fried:()=>F.lumpGeo(.09*s,.08*s,.085*s,{box:.5,amp:.06,seed,detail:12,col:(a,n)=>F.mix(0xf2c04e,0xb8701f,clamp((n(4)-.4)*1.6+Math.pow(Math.max(...a.map(Math.abs)),6)*.25))}),
 salmon:()=>F.lumpGeo(.125*s,.085*s,.11*s,{box:.5,amp:.035,seed,detail:20,col:(a,n)=>{const w=Math.sin((a[0]+.6*Math.abs(a[2])+.2*n(2))*17);return F.mix(0xf9834f,0xee6a3a,n(3)).lerp(Col(0xffd9c0),clamp((w-.72)*4))}}),
 pork:()=>F.lumpGeo(.14*s,.11*s,.125*s,{box:.62,amp:.09,freq:2.4,seed,detail:16,col:(a,n)=>{const c=F.mix(0xe08a7c,0xc96a60,n(4));return c.lerp(Col(0xfae6da),Math.max(clamp((a[0]+.25*n(3,5)-.72)*6),clamp((Math.abs(Math.sin((a[0]*1.1+.5*n(2,4))*5))-.93)*11),clamp((n(4,2)+.3*n(9)-.92)*7)))}}),
 porkDone:()=>F.lumpGeo(.14*s,.11*s,.125*s,{box:.66,amp:.1,freq:2.4,seed,detail:16,col:(a,n)=>F.mix(0xa9572a,0x713012,n(5)*.8+n(12,2)*.3).lerp(Col(0xd99a5c),Math.max(clamp((a[0]-.6)*4)*.6,clamp((n(3,2)-.68)*4)))})}[kind]());
F.chunks=(parent,kind,spots,{s=1,t0=.15,dt=.09,m={}}={})=>{const G=[1,2,3].map(i=>F.chunkG(kind,s,i));const mt=F.wet(0xffffff,{vertexColors:true,roughness:.5,clearcoat:.3,...m});const L=spots.map((p,i)=>F.place(mesh(G[i%3],mt,p,parent),p,[.3*Math.sin(i*3),i*1.3,.3*Math.cos(i*5)],t0+dt*i));return{L,m:mt,at:u=>F.drops(L,u)}};
F.spots=(n,R,y,{a0=0,j=.03,seed=2}={})=>{const r=F.rng(seed);return[...Array(n)].map((_,i)=>{const a=a0+i*2.4,d=R*Math.sqrt((i+.5)/n);return V(d*Math.cos(a),y+j*r(),d*Math.sin(a))})};
F.ringG=(R=.08,r=.013,arc=Math.PI*1.1)=>new THREE.TorusGeometry(R,r,8,20,arc);
F.leekG=()=>new THREE.LatheGeometry([[.03,-.03],[.055,-.03],[.058,0],[.055,.03],[.03,.03],[.03,-.03]].map(q=>new THREE.Vector2(...q)),20);
F.herbG=()=>{const g=new THREE.PlaneGeometry(.1,.13,4,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),v=p.getY(i)/.13+.5;p.setXYZ(i,x*(.35+1.2*Math.sin(Math.PI*Math.min(1,v*.9+.05)))*(1+.35*Math.sin(v*17)),p.getY(i),.25*x*x*10+.02*Math.sin(v*6))}g.rotateX(-Math.PI/2);g.computeVertexNormals();return g};
F.herbM=()=>F.wet(0xffffff,{roughness:.55,clearcoat:.15,side:THREE.DoubleSide});F.GREEN=[0x3f8f2f,0x2f7a28,0x57a83c];
F.sprigG=()=>{const a=[];const add=(x0,y0,x1,y1)=>{const d=Math.hypot(x1-x0,y1-y0),g=new THREE.BoxGeometry(d,.006,.006);g.rotateZ(Math.atan2(y1-y0,x1-x0));g.translate((x0+x1)/2,(y0+y1)/2,0);a.push(g)};add(0,0,0,.17);for(let i=0;i<5;i++)for(const s of [-1,1])add(0,.03+.03*i,s*(.055-.006*i),.07+.03*i);  // ディル
 const n=a.reduce((q,g)=>q+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3),I=[];let o=0;for(const g of a){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);for(const i of g.index.array)I.push(i+o);o+=g.attributes.position.count}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);g.translate(0,-.08,0);g.rotateX(-Math.PI/2);return g};
F.bayLeaf=(parent,s=1)=>{const g=new THREE.PlaneGeometry(.15,.4,8,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)/.4+.5,x=p.getX(i);p.setXYZ(i,x*Math.pow(Math.sin(Math.PI*clamp(v*.96+.02)),.8),p.getY(i),1.6*x*x+.05*Math.sin(v*3))}g.rotateX(-Math.PI/2);g.computeVertexNormals();
 const T=F.tex(128,256,(x,w,h)=>{x.fillStyle='#74894a';x.fillRect(0,0,w,h);x.strokeStyle='#b9c48a';x.lineWidth=5;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=2;for(let i=0;i<9;i++){const y=30+i*26;x.beginPath();x.moveTo(0,y-22);x.lineTo(w/2,y);x.lineTo(w,y-22);x.stroke()}});
 const w=F.group(parent);mesh(g,F.wet(0xffffff,{map:T,roughness:.5,side:THREE.DoubleSide}),V(0,0,0),w).scale.setScalar(s);return w};
F.butter=(parent,s=1)=>{const w=F.group(parent);w.m=F.wet(0xffd95a,{roughness:.35});rbox(.3*s,.14*s,.2*s,.02,w.m,V(0,.07*s,0),w);return w};
F.yolk=(parent,s=1)=>{const w=F.group(parent);const wh=F.lump(.25*s,.035*s,.23*s,{amp:.12,freq:2,detail:16},F.wet(0xfffdf4,{roughness:.15,clearcoat:1,transparent:true,opacity:.92}),V(0,.02,0),w);w.white=wh;const y=mesh(new THREE.SphereGeometry(.1*s,28,20),F.wet(0xffa814,{roughness:.12,clearcoat:1}),V(0,.05*s,0),w);y.scale.y=.68;w.y=y;return w};
F.shredG=()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.07,0,0),V(0,.02,.012),V(.07,0,0)]),6,.0105,6);
F.cheese=(parent,n,o={})=>F.scatter(parent,F.shredG(),F.wet(0xffffff,{roughness:.4}),n,{cols:[0xffd76a,0xffe08a,0xf7c64f],s:[.8,.6],flat:true,h:1.4,...o});
// 溶けたチーズの膜（山の形にそわせる）
F.melt=(parent,R,y,H,Rh=.6,seed=1)=>{const g=new THREE.RingGeometry(.001,1,90,26);g.rotateX(-Math.PI/2);const p=g.attributes.position,cs=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z),a=Math.atan2(z,x);const e=R*(1+.16*Math.sin(a*5+seed)+.1*Math.sin(a*9+seed*2)),X=x*e,Z=z*e,D=Math.hypot(X,Z);const n=F.noise(X*7+seed,Z*7,2);p.setXYZ(i,X,y+H*(1-(D/Rh)**2)+.05*(n-.5)-.035*Math.pow(d,8),Z);const c=F.mix(0xffd96a,0xf6b93a,n).lerp(Col(0xb8671c),clamp((F.noise(X*13,Z*13,seed)-.7)*4));cs.push(c.r,c.g,c.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.computeVertexNormals();return mesh(g,F.wet(0xffffff,{vertexColors:true,roughness:.2,clearcoat:1,side:THREE.DoubleSide}),V(0,0,0),parent)};
F.beanG=(s=1,cols=[0x8a3b2a,0x6e2a1e])=>{const g=F.lumpGeo(.052*s,.034*s,.035*s,{amp:.03,seed:2,detail:8,col:(a,n)=>F.mix(cols[0],cols[1],n(3))}),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)+4.5*x*x/s)}g.computeVertexNormals();return g};
F.clam=(parent,s=1,seed=1)=>{const w=F.group(parent),g=F.group(w);g.scale.setScalar(s);const G=new THREE.SphereGeometry(1,36,18,0,6.284,0,Math.PI/2),p=G.attributes.position,cs=[];const r=F.rng(seed+3);const base=[[0xcdbb9c,0x7d6a55],[0xb9a88f,0x5f5145],[0xe0d2b4,0x94795a]][seed%3];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=Math.hypot(x,z+1)/2;const c=F.mix(base[0],base[1],clamp(.5+.5*Math.sin(d*34))*.65+.45*(F.noise(x*3+seed,z*3,1)-.3));cs.push(c.r,c.g,c.b);const k=1+.012*Math.sin(d*68);p.setXYZ(i,x*.15*k*(1-.12*z*z*(z<0?1:0)),y*.055*k,(z+1)*.115*k)}
 G.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));G.computeVertexNormals();const out=F.wet(0xffffff,{vertexColors:true,roughness:.35}),inn=F.wet(0xf6efe6,{roughness:.25,side:THREE.BackSide});const half=q=>{const h=F.group(g,V(0,.055,-.115));mesh(G,out,V(0,0,0),h);const m=mesh(G,inn,V(0,0,0),h);m.scale.setScalar(.97);if(q<0)h.scale.y=-1;return h};
 w.up=half(1);const lo=F.group(g,V(0,.055,-.115));const l1=mesh(G,F.wet(0xffffff,{vertexColors:true,roughness:.35,side:THREE.BackSide}),V(0,0,0),lo);l1.scale.y=-1;const l2=mesh(G,F.wet(0xf6efe6,{roughness:.25}),V(0,0,0),lo);l2.scale.set(.97,-.97,.97);
 w.body=F.vlump(.085,.03,.06,{amp:.12,seed,detail:12,col:(a,n)=>F.mix(0xf7b267,0xe58b3a,n(4))},{roughness:.2},V(0,.05,.0),g);w.open=k=>{w.up.rotation.x=-1.05*k;w.body.visible=k>.15};w.open(0);return w};
F.chili=(parent,s=1)=>{const w=F.group(parent);const pts=[];for(let i=0;i<=22;i++){const v=i/22;pts.push([Math.max(.001,.085*Math.pow(Math.sin(Math.PI*Math.min(1,.05+v*.93)),.6)*(1.3-.95*v)),v*.55])}const g=new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),28),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);const k=1+.22*Math.sin(a*5+y*14)+.12*Math.sin(a*9-y*30);p.setXYZ(i,x*k+.35*y*y,y,z*k*.6)}g.computeVertexNormals();
 const h=F.group(w,V(-.25*s,.07,0));h.rotation.z=-Math.PI/2;h.scale.setScalar(s);mesh(g,F.wet(0x6a1510,{roughness:.3,clearcoat:.9,side:THREE.DoubleSide}),V(0,0,0),h);const st=mesh(new THREE.CylinderGeometry(.016,.024,.13,10),mat(0x7a7a3a),V(0,-.05,0),h);return w};
F.noodles=(parent,n,R,H,{cols=[0xf0cf72,0xe8c058,0xf5dc90],th=.021,len=.34,seed=1,...opts}={})=>{const c=new THREE.CatmullRomCurve3([V(-len,-.01,-.09),V(-len/2,.012,0),V(0,.02,.035),V(len/2,.012,0),V(len,-.01,-.09)]);return F.rain(parent,new THREE.TubeGeometry(c,14,th,7),F.wet(0xffffff,{roughness:.35,clearcoat:.4}),n,(i,r)=>{const [x,z,d]=F.disk(r,R),b=Math.atan2(z,x);return{p:V(x,.02+H*(i/n)*(1-.55*(d/R)**2),z),r:[(r()-.5)*.2,Math.PI/2-b+(r()-.5)*.8,(r()-.5)*.2],s:.8+.4*r(),c:cols[i%cols.length]}},{seed,...opts})};
F.crisp=(parent,n,R,y,H,opts={})=>{const c=new THREE.CatmullRomCurve3([V(-.2,0,.03),V(-.1,.05,-.04),V(0,.01,.05),V(.1,.06,-.03),V(.2,.01,.02)]);return F.scatter(parent,new THREE.TubeGeometry(c,18,.0135,6),F.wet(0xffffff,{roughness:.45,clearcoat:.4}),n,{R,y,H,flat:true,cols:[0xdd9128,0xc57a1a,0xeaaa40],s:[.75,.5],...opts})};
F.limeWedge=(parent,s=1,c=[0x4f9a2c,0xd9ec9a])=>{const g=F.group(parent);g.scale.setScalar(s);const o=mesh(new THREE.SphereGeometry(.15,24,18,0,Math.PI/2.4),F.wet(c[0],{roughness:.35}),V(0,0,0),g);const fm=F.wet(c[1],{roughness:.2,side:THREE.DoubleSide});for(const a of [0,Math.PI/2.4]){const h=F.group(g);h.rotation.y=-a;const q=mesh(new THREE.CircleGeometry(.146,28,Math.PI/2,Math.PI),fm,V(0,0,0),h)}return g};
F.ladle=(parent,c)=>{const g=F.group(parent);const m=new THREE.MeshStandardMaterial({color:0xd5d9de,metalness:1,roughness:.25,side:THREE.DoubleSide});mesh(new THREE.SphereGeometry(.2,32,16,0,6.284,Math.PI/2,Math.PI/2),m,V(0,0,0),g);const h=mesh(new THREE.CylinderGeometry(.02,.02,.95,12),m,V(.38,.36,0),g);h.rotation.z=-.75;const l=mesh(new THREE.CircleGeometry(.193,32),F.wet(c,{roughness:.15}),V(0,-.02,0),g);l.rotation.x=-Math.PI/2;const s=F.stream(parent,c);s.scale.x=s.scale.z=2.2;
 g.at=(u,t0,t1,y)=>{const q=eout((u-t0)/.4)*(1-eio((u-t1)/.3));g.visible=q>.01&&u>t0;g.position.set(lerp(1.7,.22,q),1.0,.05);g.rotation.z=.8*clamp((u-t0-.35)/.25);s.position.set(.06,0,.05);s.between(.93,y,u>t0+.5&&u<t1?clamp((u-t0-.5)/.12):0)};return g};
F.board=(parent,c=0x7a4a26,w=1.5,d=1.2)=>rbox(w,.05,d,.025,mat(c,{roughness:.6}),V(0,.03,0),parent);
// ---- 進行
const Q=[V(.35,3.0,3.5),V(0,.42,0)],tp=[V(.1,3.3,2.8),V(0,.34,0)],Hi=[V(0,2.5,4.3),V(0,.62,0)];const CAM={Q,tp,Hi};
const sh=(a,b,bg,f=30)=>[a[0],a[1],b[0],b[1],bg,f],z=(q,k,dx=0)=>[q[0].clone().multiplyScalar(k).add(V(dx,0,0)),q[1]];
const CLOSED=['hook','quiz','c3','c2','c1'],DISH=[...CLOSED,'ans','name','end','cite','outro'];
F.quiz=({rank,tag,items,shots,stages,dish,build,pics})=>{  // pics: 正解のあとに画面いっぱいに見せる実物の写真（food.js の photos の list）
   // dish:{g:台ごと, B:中身, up(v,t,id)}、build: ふたなしで盛り付ける場面の id
 const SHOTS={hook:sh(z(Q,1.02),z(Q,.95),'night'),quiz:sh(z(Q,1.0),z(Q,.96),'night'),c3:sh(z(Q,.95),z(Q,.94),'night'),c2:sh(z(Q,.92),z(Q,.91),'night'),c1:sh(z(Q,.89),z(Q,.88),'night'),ans:sh(z(Q,1.0),z(Q,.88),'gold'),name:sh(z(Q,.88,.35),z(Q,.82,-.35),'gold'),end:sh(z(tp,1.02),z(tp,.96),'gold'),cite:sh(z(Q,.9),z(Q,.88),'cream'),outro:sh(z(Q,.9),z(Q,.88),'cream')};
 for(const [id,[c,bg,a=1.03,b=.96,dx=0]] of Object.entries(shots)){const q=typeof c==='string'?CAM[c]:c;SHOTS[id]=sh(z(q,a,-dx),z(q,b,dx),bg)}
 const clo=F.cloche(dish.g),steam=F.steam(dish.g,{n:12,r:.35,y:.4}),conf=F.confetti(dish.g);
 const update=(id,u,t,s)=>{F.now=t;for(const [ids,g,fn] of stages){g.visible=ids.includes(id);if(g.visible)fn(id,u,t,s)}
  const pl=id===build;dish.g.visible=pl||DISH.includes(id);
  if(dish.g.visible){const closed=CLOSED.includes(id),o=id==='ans'?eio((u-.15)/.8):closed?0:1;dish.B.visible=!closed;dish.up?.(pl?u:99,t,id);
   clo.visible=!pl&&o<.98;clo.scale.setScalar(1.08);clo.position.set(o*.9,(closed?.02:.1)+1.9*o,-o*.6);clo.rotation.z=-.7*o;if(closed&&id!=='hook')clo.position.y+=.012*Math.abs(Math.sin(t*22));
   steam(t,closed?0:pl?clamp(u-1)*.6:.75);conf(id==='ans'?u-.35:id==='name'?u+F.scenes.ans.len-.35:-1);dish.g.rotation.y=closed||pl?0:.22*Math.sin(t*.5)}
  F.overlay(id,u,t,items,{n:rank,t:s.id==='name'?s.dur-1.7:0,...(tag?{tag}:{}),...(pics?{photos:{ids:['name','end'],list:pics}}:{})});
  return id==='hook'||id==='quiz'?{q:['？','y',V(0,.7,.38),id==='hook'?1:eout(u/.3),0,4.2+.25*Math.sin(t*5)]}:{}};
 return{SHOTS,update,BG:{night:Col(0x2b2350),lem:Col(0xfbeec2),gold:Col(0xf7c948)}}};
return F}
