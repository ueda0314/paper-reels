// 料理クイズ（日本食）: 横浜家系ラーメン ほうれん草 → 海苔 → 小麦粉（太麺） → 豚骨・鶏ガラ → 醤油だれ・鶏油 → 盛り付け
import food from '../../food.js';
const pic=async n=>{const i=new Image();i.src=`eps/food_iekei/photo${n}.jpg`;await i.decode();return i};
const PICS=[  // 正解のあとに見せる実物の写真
 {img:await pic(1),at:0,x:[50,50],z:[1.12,1],note:'写真：SELEGALA（CC0）'},
 {img:await pic(2),at:4.8,x:[35,62],z:[1,1],note:'写真：SELEGALA（CC0）'},
 {img:await pic(3),at:9.6,x:[78,52],z:[1,1],note:'写真：ノボホショコロトソ（CC BY 4.0）'}];
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;const F=food(K);const Col=c=>new THREE.Color(c);
// ---- ほうれん草（1株）
function leafGeo(w,l,seed){const g=new THREE.PlaneGeometry(w,l,10,16);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)/l+.5,x=p.getX(i)/w*2;const k=Math.pow(Math.sin(Math.PI*Math.min(1,.06+v*.92)),.7)*(1.15-.45*v);p.setXYZ(i,x*w/2*k,p.getY(i)+l/2,.045*x*x+.02*Math.sin(v*11+x*4+seed)*Math.abs(x)-.09*v*v)}g.computeVertexNormals();return g}
const LG=[1,2,3].map(s=>leafGeo(.2,.3,s*2));
function spinach(parent,s=1,seed=1){const w=F.group(parent),g=F.group(w);g.scale.setScalar(s);const r=F.rng(seed);const lm=F.wet(0xffffff,{color:0x2f7a2c,roughness:.42,side:THREE.DoubleSide}),sm=F.wet(0x8fc06a,{roughness:.4});
 w.root=mesh(new THREE.SphereGeometry(.04,16,12),F.wet(0xc98a80),V(0,.05,0),g);
 for(let i=0;i<11;i++){const h=F.group(g,V(0,.06,0));h.rotation.set((r()-.5)*.75,0,-Math.PI/2+(r()-.5)*.55);const L=.24+.1*r();limb(V(0,0,0),V(0,L,0),.013,sm,h);const l=mesh(LG[i%3],lm,V(0,L-.02,0),h);l.rotation.y=r()*3}
 w.leaf=lm;return w}
// ---- 海苔
const noriT=F.tex(256,256,(x)=>{x.fillStyle='#10231a';x.fillRect(0,0,256,256);const r=F.rng(4);for(let i=0;i<1500;i++){x.fillStyle=['rgba(40,75,50,.4)','rgba(5,12,8,.5)','rgba(70,95,60,.22)'][i%3];x.fillRect(r()*256,r()*256,2+9*r(),1+2*r())}});
function nori(parent,w=.62,l=.72,sd=0){const g=new THREE.PlaneGeometry(w,l,14,14);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.018*Math.sin(p.getX(i)*9+sd)+.014*Math.sin(p.getY(i)*8+sd*2));g.computeVertexNormals();return mesh(g,new THREE.MeshPhysicalMaterial({map:noriT,roughness:.4,clearcoat:.35,clearcoatRoughness:.5,side:THREE.DoubleSide}),V(0,0,0),parent)}
// ---- 太麺（ゆるく曲がった太い筒の束）
function noodles(parent,n,R,H,opts,seed=1){const c=new THREE.CatmullRomCurve3([V(-.34,-.01,-.09),V(-.17,.012,.0),V(0,.02,.035),V(.17,.012,.0),V(.34,-.01,-.09)]);return F.rain(parent,new THREE.TubeGeometry(c,16,.021,8),F.wet(0xffffff,{roughness:.35,clearcoat:.4}),n,(i,r)=>{const d=R*Math.sqrt(r()),b=r()*6.283,a=Math.PI/2-b+(r()-.5)*.7;return{p:V(d*Math.cos(b),.02+H*(i/n)*(1-.55*(d/R)**2),d*Math.sin(b)),r:[(r()-.5)*.15,a,(r()-.5)*.15],s:.85+.4*r(),c:[0xf0cf72,0xe8c058,0xf5dc90][i%3]}},{seed,...opts})}
// ---- 骨
const boneM=()=>F.wet(0xf0e2c8,{roughness:.45});
function bone(parent,l=.62,s=1){const w=F.group(parent),g=F.group(w);g.scale.setScalar(s);const m=boneM();const b=F.lathe([[.001,-l/2],[.075,-l/2],[.085,-l/2+.05],[.052,-l*.28],[.045,0],[.052,l*.28],[.085,l/2-.05],[.075,l/2],[.001,l/2]],m,V(0,0,0),g,24);b.rotation.z=Math.PI/2;
 for(const x of [-1,1])for(const z of [-.055,.055])mesh(F.lumpGeo(.078,.072,.075,{amp:.05,detail:8}),m,V(x*(l/2),0,z),g);return w}
function carcass(parent){const w=F.group(parent);mesh(F.lumpGeo(.25,.14,.17,{amp:.1,freq:3,seed:6,detail:18,col:(a,n)=>F.mix(0xeec3a4,0xd98f7c,clamp((n(4)-.35)*2)).lerp(Col(0xf7ead2),clamp((n(8,2)-.6)*4))}),F.wet(0xffffff,{vertexColors:true}),V(0,0,0),w);const m=boneM();
 for(let i=0;i<5;i++){const t=mesh(new THREE.TorusGeometry(.155,.014,8,22,Math.PI),m,V(-.15+.075*i,.0,0),w);t.rotation.y=Math.PI/2}limb(V(-.24,.1,0),V(.3,.13,0),.024,m,w);return w}
// ---- チャーシュー
const chG=F.lumpGeo(.25,.032,.22,{box:.75,amp:.05,freq:2.2,seed:3,detail:30,col:(a,n)=>{const d=Math.hypot(a[0],a[2]),an=Math.atan2(a[2],a[0]);const sp=Math.sin(d*15-an+n(4)*2.5);let c=F.mix(0xc98a68,0xb06a4a,n(6));c.lerp(Col(0xf3dcc0),clamp((sp-.45)*2.6)*(d<.86?1:0)*.9);return c.lerp(Col(0x6e3517),clamp((d-.88)*9))}});
const chashu=parent=>mesh(chG,F.wet(0xffffff,{vertexColors:true,roughness:.4}),V(0,0,0),parent);
const bubbles=(parent,n,c)=>[...Array(n)].map((_,i)=>{const o=mesh(new THREE.SphereGeometry(.028,14,10),F.wet(c,{roughness:.1,transparent:true,opacity:.8}),V(0,0,0),parent);const a=i*2.1,d=.62*Math.sqrt(((i*7)%n+1)/(n+1));o.userData={x:d*Math.cos(a),z:d*Math.sin(a),o:(i*.37)%1};return o});
const boil=(B,t,y,k)=>B.forEach(o=>{const d=o.userData,f=(t*1.6+d.o)%1;o.visible=k>.3&&f<.8;o.position.set(d.x,y,d.z);o.scale.setScalar(.4+1.1*f)});
// ==== 場面 ====
const s1=F.stage();F.pot(s1,.74,.4,0x3b5f8a);const water=F.liquid(s1,.685,0xcfe8ee,.27,{transparent:true,opacity:.55,roughness:.08});const sp1=[0,1,2].map(i=>spinach(s1,1.1,i+3));const b1=bubbles(s1,16,0xf2fbff),st1=F.steam(s1,{n:12,r:.45,y:.4,op:.28});
const s2=F.stage();rbox(1.45,.06,1.3,.03,mat(0xe6cfa0,{roughness:.6}),V(0,.03,0),s2);const no=[0,1,2].map(i=>{const g=F.group(s2);const n=nori(g,.72,.8,i*1.7);n.rotation.x=-Math.PI/2;n.position.y=.03;return g});
const s3=F.stage();const fb=F.group(s3);F.bowl(fb,.74,.32,0x4b8078);const flour=F.rain(fb,F.lumpGeo(.015,.011,.015,{amp:.2,freq:2,detail:1}),mat(0xffffff,{roughness:1}),1500,(i,r)=>{const a=r()*6.283,d=.5*Math.sqrt(r()),H=.12+.28*(i/1500)*(1-d/.5);return{p:V(d*Math.cos(a),Math.max(.09,H),d*Math.sin(a)),r:[r()*3,r()*3,0],s:.7+.9*r(),c:[0xffffff,0xfbf5e6][i%2]}},{t0:.15,dur:.95,h:1.5,fall:.33,spread:.05,seed:3});
const pile=mesh(F.lumpGeo(.5,.28,.5,{amp:.03,freq:6,detail:22}),mat(0xfaf4e4,{roughness:1}),V(0,.09,0),fb);const dough=mesh(F.lumpGeo(.4,.24,.38,{amp:.05,freq:2,seed:7,detail:24}),F.wet(0xf2dfa6,{roughness:.6,clearcoat:.15}),V(0,.3,0),fb);
const nt=F.group(s3);rbox(1.5,.05,1.2,.025,mat(0x7a4a26,{roughness:.6}),V(0,.03,0),nt);const nd=noodles(F.group(nt,V(0,.06,0)),120,.36,.26,{t0:2.85,dur:.75,h:1.0,fall:.3});
const s4=F.stage();F.pot(s4,.76,.46,0x8d949c);const broth=F.liquid(s4,.7,0xe8d2a8,.34,{roughness:.2});const bs=[bone(s4,.62),bone(s4,.6),carcass(s4),bone(s4,.55),bone(s4,.6)];const bp=[V(-.1,.13,.28),V(.12,.15,-.26),V(.12,.32,.1),V(-.32,.33,-.06),V(.2,.4,-.22)],br=[.25,-.35,.5,1.25,2.7];const b4=bubbles(s4,18,0xf4e4c4),st4=F.steam(s4,{n:14,r:.45,y:.45,op:.34});
// どんぶり
const mkBowl=p=>{const g=F.group(p);F.bowl(g,.76,.42,0xfdfaf2);const band=mesh(new THREE.CylinderGeometry(.752,.70,.085,72,1,true),F.wet(0xc1272d,{roughness:.25,clearcoat:1,side:THREE.DoubleSide}),V(0,.352,0),g);return g};
const SOUP=0xc08a4a;const oilDrops=(p,n,R,seed)=>F.rain(p,new THREE.CylinderGeometry(.04,.04,.004,20),F.wet(0xf2b52c,{roughness:.08,transparent:true,opacity:.75}),n,(i,r)=>{const a=r()*6.283,d=R*Math.sqrt(r()),s=.35+.95*r();return{p:V(d*Math.cos(a),0,d*Math.sin(a)),r:[0,0,0],s:[s,1,s]}},{seed,spread:0});
const s5=F.stage();mkBowl(s5);const tare=F.liquid(s5,.66,0x2b0f06,.08,{roughness:.1});const od=oilDrops(s5,46,.58,3);const jugs=[F.jug(s5),F.jug(s5)];jugs.forEach(j=>j.scale.setScalar(.95));const stT=F.stream(s5,0x3a1508),stO=F.stream(s5,0xf0ae22),stS=F.stream(s5,0xe0c08a);stS.scale.x=stS.scale.z=2.2;const st5=F.steam(s5,{n:12,r:.4,y:.4,op:.3});
const lad=F.group(s5);{const m=new THREE.MeshStandardMaterial({color:0xd5d9de,metalness:1,roughness:.25,side:THREE.DoubleSide});mesh(new THREE.SphereGeometry(.2,32,16,0,6.284,Math.PI/2,Math.PI/2),m,V(0,0,0),lad);const h=mesh(new THREE.CylinderGeometry(.02,.02,.95,12),m,V(.38,.36,0),lad);h.rotation.z=-.75;const l=mesh(new THREE.CircleGeometry(.193,32),F.wet(0xe0c08a,{roughness:.15}),V(0,-.02,0),lad);l.rotation.x=-Math.PI/2}
// 完成のどんぶり
const dish=F.stage();const B=F.group(dish);mkBowl(B);const soup=F.liquid(B,.685,SOUP,.32,{roughness:.12});const od2=oilDrops(B,44,.63,5);od2.position.y=.328;
const N=noodles(F.group(B,V(0,.225,.02)),140,.36,.17,{t0:.25,dur:.7,h:1.3,fall:.35},6);
const cs=[chashu(B),chashu(B)],cp=[V(.3,.4,.16),V(.12,.43,.33)],cr=[[.22,.3,-.1],[.26,-.4,.06]];
const sg=F.group(B);const sps=[0,1].map(i=>{const s=spinach(sg,.78,i+9);s.root.visible=false;s.position.set(-.12+.02*i,.0+.05*i,.02*i);s.rotation.y=.35*i;return s});sps.forEach(s=>s.leaf.color.set(0x1f6424));
const nn=[0,1,2].map(i=>{const g=F.group(B);const n=nori(g,.42,.5,i*2);n.position.y=.13;return g}),np=[V(-.25,.36,-.4),V(.05,.36,-.5),V(.34,.36,-.4)],nr=[.42,.03,-.45];
const clo=F.cloche(dish),dS=F.steam(dish,{n:12,r:.35,y:.45}),conf=F.confetti(dish);
const Q=[V(.35,3.0,3.5),V(0,.42,0)],tp=[V(.1,3.3,2.8),V(0,.34,0)],Hi=[V(0,2.5,4.3),V(0,.62,0)];
const sh=(a,b,bg,f=30)=>[a[0],a[1],b[0],b[1],bg,f];const z=(q,k,dx=0)=>[q[0].clone().multiplyScalar(k).add(V(dx,0,0)),q[1]];
const SHOTS={hook:sh(z(Q,1.02),z(Q,.95),'night'),m1:sh(z(tp,1.05),z(tp,.98),'mint'),m2:sh(z(Q,1.02),z(Q,.96),'cream'),g1:sh(z(Q,.98,-.5),z(Q,.93,.5),'lav'),m3:sh(z(tp,1.04),z(tp,.97),'lem'),m4:sh(z(tp,1.06),z(tp,.98),'rose'),g2:sh(z(Q,1.0,-.5),z(Q,.95,.5),'lav'),m5:sh(Hi,z(Hi,.93),'sky'),plate:sh(z(Q,1.0),z(Q,.92),'mint'),
 quiz:sh(z(Q,1.0),z(Q,.96),'night'),c3:sh(z(Q,.95),z(Q,.94),'night'),c2:sh(z(Q,.92),z(Q,.91),'night'),c1:sh(z(Q,.89),z(Q,.88),'night'),ans:sh(z(Q,1.0),z(Q,.88),'gold'),name:sh(z(Q,.88,.35),z(Q,.82,-.35),'gold'),end:sh(z(tp,1.02),z(tp,.96),'gold'),cite:sh(z(Q,.9),z(Q,.88),'cream'),outro:sh(z(Q,.9),z(Q,.88),'cream')};
const items=[['m1',.4,'ほうれん草'],['m2',.4,'海苔'],['m3',.4,'小麦粉'],['m4',.4,'豚の骨'],['m4',1.2,'鶏ガラ'],['m5',.5,'醤油だれ'],['m5',1.5,'鶏の油'],['plate',1.7,'チャーシュー']];
const DISH=['hook','plate','quiz','c3','c2','c1','ans','name','end','cite','outro'];
function update(id,u,t,s){
 s1.visible=id==='m1';s2.visible=id==='m2'||id==='g1';s3.visible=id==='m3';s4.visible=id==='m4'||id==='g2';s5.visible=id==='m5';dish.visible=DISH.includes(id);
 if(s1.visible){water.wave(t,.014);sp1.forEach((o,i)=>{F.drop(o,u,.15+.2*i,[V(-.28,.25,.18),V(-.2,.28,-.18),V(-.24,.33,0)][i],{h:1.7});o.rotation.y=[.25,-.3,.05][i]+.05*Math.sin(t*3+i);o.position.y+=.012*Math.sin(t*5+i);o.leaf.color.set(0x3a7f34).lerp(Col(0x1f7a22),clamp(u-1))});boil(b1,t,.28,1);st1(t,1)}
 if(s2.visible){const v=id==='m2'?u:99;no.forEach((g,i)=>{const k=clamp((v-.15-.3*i)/.6);g.visible=k>0;const e=1-eout(k);g.position.set([-.22,.2,0][i]+.5*e*Math.sin(k*7),.07+.035*i+1.5*e,[-.08,-.04,.1][i]);g.rotation.set(.5*e*Math.sin(k*9),[.18,-.22,.04][i]+e,.5*e)})}
 if(s3.visible){fb.visible=u<2.7;nt.visible=u>=2.7;flour.visible=pile.visible=u<1.9;flour.at(u);const k=clamp((u-.4)/.9);pile.visible=pile.visible&&u>.6;pile.scale.set(.7+.3*k,Math.max(.01,k),.7+.3*k);dough.visible=u>=1.8;const sq=.1*Math.sin(u*11);dough.scale.set(1+sq,1-sq,1+sq*.5);dough.rotation.y=u*1.6;nd.at(u)}
 if(s4.visible){const v=id==='m4'?u:99;bs.forEach((o,i)=>{F.drop(o,v,.15+.28*i,bp[i],{h:1.8});o.rotation.y=br[i]});const k=clamp((v-1.7)/1.6);broth.visible=k>.01;broth.position.y=lerp(.06,.35,eout(k));broth.scale.setScalar(.9+.1*k);broth.material.color.set(0xd8e4e0).lerp(Col(0xe6cd9c),clamp((v-2.3)/1.6));broth.wave(t,.012);boil(b4,t,broth.position.y,k);st4(t,k)}
 if(s5.visible){const a=clamp((u-.5)/.8),b=clamp((u-1.65)/.8),c=clamp((u-3.05)/1.5);
  tare.visible=a>.02;tare.position.y=lerp(lerp(.055,.09,a),.33,c);tare.scale.setScalar(lerp(.35+.27*a,1.03,eout(c)));tare.material.color.set(0x2b0f06).lerp(Col(SOUP),Math.pow(c,.6));tare.wave(t,.006+.01*(c>0&&c<1?1:0),c>0&&c<1?.008:0);
  od.visible=b>.05;od.position.y=tare.position.y+.008;od.scale.set(lerp(.55,1,c)*b,1,lerp(.55,1,c)*b);od.rotation.y=.5*eio(c)+.05*t;
  const J=(j,st,x0,t0,t1,side)=>{const q=eout((u-t0)/.35)*(1-eio((u-t1)/.3));j.visible=q>.01&&u>t0;j.position.set(side*lerp(1.8,.5,q),.92,0);j.rotation.y=side<0?Math.PI:0;j.rotation.z=(1.35*clamp((q-.3)/.7));st.position.x=side*.12;st.between(1.05,tare.position.y,u>t0+.35&&u<t1?clamp((u-t0-.35)/.12):0)};
  J(jugs[0],stT,0,.15,1.3,1);J(jugs[1],stO,0,1.35,2.5,-1);const lq=eout((u-2.55)/.4)*(1-eio((u-4.6)/.3));lad.visible=lq>.01;lad.position.set(lerp(1.7,.22,lq),1.0,.05);lad.rotation.z=.8*clamp((u-2.9)/.25);stS.position.set(.06,0,.05);stS.between(.93,tare.position.y,u>3.05&&u<4.55?clamp((u-3.05)/.12):0);st5(t,c)}
 if(dish.visible){const pl=id==='plate',v=pl?u:99;const closed=['hook','quiz','c3','c2','c1'].includes(id);const o=id==='ans'?eio((u-.1)/.7):closed?0:1;B.visible=!closed;soup.wave(t,.003);
  N.at(v);cs.forEach((m,i)=>{F.drop(m,v,1.65+.2*i,cp[i],{h:1.4});m.rotation.set(...cr[i])});F.drop(sg,v,2.4,V(-.45,.36,.2),{h:1.4});sg.rotation.y=.15;
  nn.forEach((g,i)=>{const k=clamp((v-3.0-.18*i)/.4);g.visible=k>0&&(pl||o>.3);const e=1-eout(k);g.position.set(np[i].x,np[i].y+1.3*e,np[i].z);g.rotation.set(-.24,nr[i],0)});
  clo.visible=!pl&&o<.98;clo.scale.setScalar(1.08);clo.position.set(o*.9,(closed?.02:.1)+1.9*o,-o*.6);clo.rotation.z=-.7*o;if(closed&&id!=='hook')clo.position.y+=.012*Math.abs(Math.sin(t*22));dS(t,closed?0:pl?clamp(u-1):.8);conf(id==='ans'?u-.3:id==='name'?u+F.scenes.ans.len-.3:-1);dish.rotation.y=closed||pl?0:.2*Math.sin(t*.5)}
 F.overlay(id,u,t,items,{n:40,t:s.id==='name'?s.dur-1.7:0,tag:'世界の料理ベスト100 に入った日本食',photos:{ids:['name','end'],list:PICS}});
 const L={};if(id==='hook'||id==='quiz')L.q=['？','y',V(0,.7,.38),id==='hook'?1:eout(u/.3),0,4.2+.25*Math.sin(t*5)];return L}
return {SHOTS,update,BG:{night:new THREE.Color(0x2b2350),lem:new THREE.Color(0xfbeec2),gold:new THREE.Color(0xf7c948)}}}
