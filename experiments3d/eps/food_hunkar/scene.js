// 料理クイズ: ヒュンキャル・ベエンディ（トルコ） なす直火焼き → 皮をむいてつぶす → バター・小麦粉 → 牛乳 → チーズ → 羊肉の煮込み → 盛り付け
import food from '../../food.js';
const pic=async n=>{const i=new Image();i.src=`eps/food_hunkar/photo${n}.jpg`;await i.decode();return i};
const PICS=[  // 正解のあとに見せる実物の写真
 {img:await pic(1),at:0,x:[24,64],z:[1,1],note:'写真：E4024（CC BY-SA 4.0）'},
 {img:await pic(2),at:4,x:[36,70],z:[1,1],note:'写真：lezzetcatering.com（CC BY-SA 3.0）'},
 {img:await pic(1),at:7.6,x:[72,40],z:[1.2,1.05],note:'写真：E4024（CC BY-SA 4.0）'}];
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp}=K;const F=food(K);const Col=c=>new THREE.Color(c);
// なす（横向き）。皮と中身を別々に作る
const prof=k=>{const P=[];for(let i=0;i<=30;i++){const v=i/30,y=-.5+v;P.push([Math.max(.001,k*(.135*Math.pow(Math.sin(Math.PI*Math.min(1,.04+v*.93)),.55)*(1.25-.5*v))),y])}return P};
function egg(parent,s=1){const g=F.group(parent);const r=F.group(g);r.rotation.z=-Math.PI/2+.12;const skinM=F.wet(0x3b1450,{roughness:.16,clearcoat:1});F.lathe(prof(1),skinM,null,r,48);
 const cap=mat(0x5f8a3a,{roughness:.7});const cc=mesh(new THREE.ConeGeometry(.1,.13,7),cap,V(0,.47,0),r);cc.scale.set(1,1,1);const st=mesh(new THREE.CylinderGeometry(.022,.032,.15,10),cap,V(.01,.58,0),r);st.rotation.z=.15;g.scale.setScalar(s);const w=F.group(parent);w.add(g);w.skin=skinM;w.cap=cap;return w}
// ---- 直火
const grill=F.stage();const iron=new THREE.MeshStandardMaterial({color:0x2b2d33,metalness:.6,roughness:.5});
mesh(new THREE.CylinderGeometry(.62,.68,.1,48),iron,V(0,.05,0),grill);mesh(new THREE.CylinderGeometry(.3,.34,.08,40),new THREE.MeshStandardMaterial({color:0x8d8f96,metalness:.8,roughness:.4}),V(0,.13,0),grill);
for(const z of [-.24,-.08,.08,.24])rbox(1.24,.03,.03,.012,iron,V(0,.36,z*1.25),grill);for(const x of [-.56,.56]){rbox(.03,.03,.7,.012,iron,V(x,.345,0),grill);for(const z of [-.3,.3])rbox(.03,.3,.03,.012,iron,V(x,.2,z),grill)}
const eggs=[egg(grill,.98),egg(grill,.98)];const fire=F.fire(grill,[...Array(12)].map((_,i)=>V(.34*Math.cos(i*.5236),.14,.3*Math.sin(i*.5236))),.34);const fl=new THREE.PointLight(0xff7a20,0,3);fl.position.set(0,.35,.3);grill.add(fl);const smoke=F.steam(grill,{n:14,r:.35,y:.5,h:1.4,op:.35,c:0x888888});
// ---- 皮むき → つぶす
const FL=(a,n)=>F.mix(0xe6dfae,0xb8a56a,clamp((n(4)-.5)*2.2+(n(12,3)-.5)));
const peel=F.stage();F.bowl(peel,.72,.3,0xe9b44c);const flesh=F.group(peel);const fr=F.group(flesh,V(0,.36,0));fr.rotation.z=-Math.PI/2+.1;
const fg=F.lumpGeo(.15,.5,.15,{amp:.07,freq:3,detail:22,col:FL});mesh(fg,F.wet(0xffffff,{vertexColors:true,roughness:.3}),V(0,0,0),fr);
const charM=mat(0x17120f,{roughness:.95,side:THREE.DoubleSide});const strips=[...Array(5)].map((_,i)=>{const pts=prof(1.22).map(([r,y])=>new THREE.Vector2(r,y));const o=mesh(new THREE.LatheGeometry(pts,8,-.9+i*.62,.6),charM,V(0,0,0),F.group(flesh,V(0,.36,0)));o.parent.rotation.z=-Math.PI/2+.1;return o});
const mash=mesh(F.lumpGeo(.46,.15,.46,{amp:.13,freq:3.2,seed:5,detail:26,col:FL}),F.wet(0xffffff,{vertexColors:true,roughness:.35}),V(0,.24,0),peel);
const masher=F.group(peel);{const m=new THREE.MeshStandardMaterial({color:0xd5d9de,metalness:1,roughness:.25});for(let i=-2;i<=2;i++)rbox(.4,.03,.03,.01,m,V(0,0,i*.075),masher);for(const z of [-.15,.15]){rbox(.03,.03,.33,.01,m,V(z*1.27,0,0),masher)}mesh(new THREE.CylinderGeometry(.02,.02,.5,12),m,V(0,.25,0),masher);mesh(new THREE.CylinderGeometry(.045,.045,.34,16),mat(0x9b5a2e),V(0,.62,0),masher)}
// ---- フライパンのソース
const pan=F.stage();F.pan(pan,.74);const butter=F.group(pan);rbox(.3,.14,.2,.02,F.wet(0xffd95a,{roughness:.35}),V(0,.07,0),butter);
const pool=F.liquid(pan,.64,0xf4c33a,.06),flour=F.rain(pan,F.lumpGeo(.018,.012,.018,{amp:.2,freq:2,detail:1}),mat(0xffffff,{roughness:1}),900,(i,r)=>{const a=r()*6.283,d=.42*Math.sqrt(r());return{p:V(d*Math.cos(a),.075+.09*(1-d/.42)*r(),d*Math.sin(a)),r:[r()*3,r()*3,0],s:.7+r()}},{t0:1.35,dur:1.1,h:1.4,fall:.35,seed:3});
const jug=F.jug(pan);jug.scale.setScalar(1.35);const stream=F.stream(pan,0xffffff);const sp=F.spoon(pan);const psteam=F.steam(pan,{n:10,r:.4,y:.15,h:1.1,op:.25});
const shred=(()=>{const c=new THREE.CatmullRomCurve3([V(-.07,0,0),V(0,.02,.012),V(.07,0,0)]);return new THREE.TubeGeometry(c,6,.0105,6)})();
const cheese=F.rain(pan,shred,F.wet(0xffffff,{roughness:.4}),190,(i,r)=>{const a=r()*6.283,d=.4*Math.sqrt(r());return{p:V(d*Math.cos(a),.15+.07*(1-d/.4)*r(),d*Math.sin(a)),r:[(r()-.5)*.6,r()*6.283,(r()-.5)*.6],s:.8+.6*r(),c:[0xffd76a,0xffe08a,0xf7c64f][i%3]}},{t0:.4,dur:1.1,h:1.4,seed:4});
const dol=[0,1,2,3].map(i=>mesh(F.lumpGeo(.17,.1,.15,{amp:.14,freq:3,seed:i,detail:14,col:FL}),F.wet(0xffffff,{vertexColors:true,roughness:.35}),V(0,0,0),pan));
const cream=F.liquid(pan,.655,0xf3ebcb,.15,{roughness:.35});const flecks=F.rain(pan,new THREE.BoxGeometry(.014,.004,.008),mat(0x9a7d3f),60,(i,r)=>{const a=r()*6.283,d=.58*Math.sqrt(r());return{p:V(d*Math.cos(a),.168,d*Math.sin(a)),r:[0,r()*6,0],s:.7+r()}},{seed:15});
// ---- 羊の煮込み
const pot=F.stage();F.pot(pot,.72,.4,0xc9772b);const sauce=F.liquid(pot,.665,0xa8290f,.27,{roughness:.18});
const lambG=[1,2,3].map(s=>F.lumpGeo(.125,.1,.115,{box:.62,amp:.055,freq:2.2,seed:s,detail:16,col:(a,n)=>F.mix(0xa5613c,0x6e3319,n(5)*.7+n(13,2)*.4).lerp(Col(0xc98d62),clamp((n(9,3)-.74)*4))}));const lambM=()=>F.wet(0xffffff,{vertexColors:true,roughness:.6,clearcoat:.12});
const rnd=F.rng(11);const spots=[...Array(13)].map((_,i)=>{const a=i*2.4,d=.5*Math.sqrt((i+.4)/13);return V(d*Math.cos(a),.3+.03*rnd(),d*Math.sin(a))});
const lamb=spots.map((p,i)=>{const o=mesh(lambG[i%3],lambM(),p,pot);o.userData.ry=i*1.3;o.rotation.y=i*1.3;return o});
const dice=new THREE.BoxGeometry(.075,.06,.075);const toms=F.rain(pot,F.lumpGeo(.06,.045,.055,{box:.6,amp:.08,detail:8}),F.wet(0xe03a1e,{roughness:.2}),34,(i,r)=>{const a=r()*6.283,d=.58*Math.sqrt(r());return{p:V(d*Math.cos(a),.3+.05*r(),d*Math.sin(a)),r:[r(),r()*6,r()],s:.8+.5*r(),c:[0xe03a1e,0xc92a14,0xee5a30][i%3]}},{t0:1.75,dur:.6,h:1.4,seed:5});
const ons=F.rain(pot,new THREE.TorusGeometry(.085,.013,8,20,Math.PI*1.1),F.wet(0xffffff,{roughness:.3}),30,(i,r)=>{const a=r()*6.283,d=.56*Math.sqrt(r());return{p:V(d*Math.cos(a),.33+.04*r(),d*Math.sin(a)),r:[Math.PI/2+(r()-.5)*.6,0,r()*6],s:.7+.5*r(),c:[0xf6efd6,0xe9d9a5][i%2]}},{t0:2.3,dur:.6,h:1.4,seed:6});
const bub=[...Array(16)].map((_,i)=>{const o=mesh(new THREE.SphereGeometry(.03,14,10),F.wet(0xc23a18,{roughness:.1}),V(0,0,0),pot);const a=i*2.1,d=.58*Math.sqrt(((i*7)%16+1)/17);o.userData={x:d*Math.cos(a),z:d*Math.sin(a),o:(i*.37)%1};return o});const tsteam=F.steam(pot,{n:12,r:.4,y:.4,h:1.1,op:.3});
// ---- 盛り付け・完成
const dish=F.stage();F.plate(dish,.86,0x23507a);
const cg=new THREE.CircleGeometry(.62,72,0);const creamG=(()=>{const g=new THREE.RingGeometry(.001,.62,96,34);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z)/.62,a=Math.atan2(z,x);const e=1+.05*Math.sin(a*5)+.03*Math.sin(a*9+1);p.setXYZ(i,x*e,.1*Math.pow(Math.max(0,1-Math.pow(d,6)),.5)+.018*Math.sin(d*26-a*2)*(1-d*d)-.045*Math.exp(-(d*d)/.12),z*e)}g.computeVertexNormals();return g})();
const cr=mesh(creamG,F.wet(0xf3ebcb,{roughness:.38,side:THREE.DoubleSide}),V(0,.07,0),dish);
const pool2=mesh(F.lumpGeo(.36,.06,.34,{amp:.1,freq:2.5,detail:20}),F.wet(0xa8290f,{roughness:.15,clearcoat:1}),V(0,.15,0),dish);
const top=[...Array(11)].map((_,i)=>{const o=mesh(lambG[i%3],lambM(),V(0,0,0),dish);const a=i*2.4,d=i>7?.09:.23*Math.sqrt((i+.7)/8);o.userData={ry:i*1.7,p:V(d*Math.cos(a)*1.1,i>7?.33:.21,d*Math.sin(a))};return o});
const tt=F.rain(dish,F.lumpGeo(.045,.035,.04,{box:.6,amp:.08,detail:8}),F.wet(0xffffff,{roughness:.2}),20,(i,r)=>{const a=r()*6.283,d=.31*Math.sqrt(r());return{p:V(d*Math.cos(a),.36-.5*d+.02,d*Math.sin(a)),r:[r(),r()*6,r()],s:.8+.5*r(),c:[0xe03a1e,0xc92a14][i%2]}},{t0:3.6,dur:.5,h:1.2,seed:8});
const par=F.rain(dish,new THREE.BoxGeometry(.034,.004,.022),mat(0x3f8a2c,{roughness:.7}),40,(i,r)=>{const a=r()*6.283,d=.4*Math.sqrt(r());return{p:V(d*Math.cos(a),.41-.6*d+.01,d*Math.sin(a)),r:[(r()-.5),r()*6,(r()-.5)],s:.7+.7*r()}},{t0:4.0,dur:.6,h:1.2,seed:9});
const clo=F.cloche(dish),dSteam=F.steam(dish,{n:12,r:.35,y:.3}),conf=F.confetti(dish);
const Q=[V(.35,3.0,3.5),V(0,.42,0)],tp=[V(.1,3.3,2.8),V(0,.34,0)],Hi=[V(0,2.5,4.3),V(0,.62,0)];
const sh=(a,b,bg,f=30)=>[a[0],a[1],b[0],b[1],bg,f];const z=(q,k,dx=0)=>[q[0].clone().multiplyScalar(k).add(V(dx,0,0)),q[1]];
const SHOTS={hook:sh(z(Q,1.02),z(Q,.95),'night'),m1:sh([V(.3,2.3,3.7),V(0,.5,0)],[V(-.2,2.1,3.4),V(0,.5,0)],'dusk'),m2:sh(z(tp,1),z(tp,.93),'lav'),m3:sh(z(tp,1.03),z(tp,.97),'lem'),m4:sh(Hi,z(Hi,.96),'sky'),m5:sh(z(tp,1.0),z(tp,.93),'mint'),g1:sh(z(Q,.95,-.5),z(Q,.9,.5),'lav'),m6:sh(z(tp,1.05),z(tp,.96),'rose'),plate:sh(z(tp,1.05),z(tp,.95),'mint'),
 quiz:sh(z(Q,1.0),z(Q,.96),'night'),c3:sh(z(Q,.95),z(Q,.94),'night'),c2:sh(z(Q,.92),z(Q,.91),'night'),c1:sh(z(Q,.89),z(Q,.88),'night'),ans:sh(z(Q,1.0),z(Q,.86),'gold'),name:sh(z(Q,.86,.35),z(Q,.8,-.35),'gold'),end:sh(z(tp,1),z(tp,.94),'gold'),cite:sh(z(Q,.9),z(Q,.88),'cream'),outro:sh(z(Q,.9),z(Q,.88),'cream')};
const items=[['m1',.4,'なす'],['m3',.5,'バター'],['m3',1.4,'小麦粉'],['m4',.5,'牛乳'],['m5',.5,'チーズ'],['m6',.6,'羊の肉'],['m6',1.8,'トマト'],['m6',2.35,'玉ねぎ']];
const DISH=['hook','plate','quiz','c3','c2','c1','ans','name','end','cite','outro'];
function update(id,u,t,s){
 grill.visible=id==='m1';peel.visible=id==='m2';pan.visible=['m3','m4','m5','g1'].includes(id);pot.visible=id==='m6';dish.visible=DISH.includes(id);
 if(id==='m1'){eggs.forEach((e,i)=>{F.drop(e,u,.1+.18*i,V(0,.5,i?.2:-.17),{h:1.7});e.rotation.x=eio((u-2.5)/.7)*Math.PI*.8*1+(i?.2:0)});const c=eio((u-1.3)/2.6);eggs.forEach(e=>{e.skin.color.set(0x3b1450).lerp(Col(0x120d0b),c);e.skin.roughness=.16+.75*c;e.skin.clearcoat=1-c;e.cap.color.set(0x5f8a3a).lerp(Col(0x2c2417),c)});const k=eout((u-.9)/.4);fire(t,k);fl.intensity=5*k*(.85+.15*Math.sin(t*21));smoke(t,clamp((u-1.6)/1))}
 if(id==='m2'){const pr=clamp((u-.4)/1.5);strips.forEach((o,i)=>{const k=eio((pr*1.7-i*.17));const q=o.parent;q.position.set((i-2)*.32*k,.36+.9*Math.sin(Math.PI*Math.min(1,k*.9))*.6+k*.2,.75*k*k+(k>0?.05:0));o.rotation.y=k*2;q.visible=k<.97;q.scale.setScalar(1-.45*k)});
  const m=clamp((u-2.3)/1.6);flesh.visible=m<.35;fr.scale.set(1-m*1.2,1,1+m);mash.visible=m>.12;mash.scale.set(lerp(.8,1.08,m),lerp(1.35,1,m),lerp(.7,1.08,m));mash.position.y=.22;const mv=Math.abs(Math.sin((u-2.2)*7));masher.visible=u>2.05;masher.position.set(.14*Math.sin(u*3),u<2.3?lerp(1.8,.7,(u-2.05)/.25):.36+.24*mv,.1*Math.cos(u*2.3))}
 if(pan.visible){const a=id==='m3'?u:99;const b=id==='m4'?u:id==='m3'?-1:99;const c=id==='m5'?u:id==='g1'?99:-1;
  F.drop(butter,a,.1,V(0,.045,0),{h:1.6});const me=eio((a-.7)/1.6);butter.scale.y*=Math.max(.02,1-me);butter.scale.x*=1+.4*me;butter.scale.z*=1+.4*me;butter.visible=butter.visible&&me<.97;pool.scale.setScalar(Math.max(.01,.2+.75*me));pool.visible=a>.7&&b<2.6;pool.position.y=.052;pool.wave(t,.006);
  flour.visible=b<1.9;flour.at(a);if(b>0){flour.scale.set(1+.2*clamp(b/2),1-.9*clamp(b/1.8),1+.2*clamp(b/2))}else flour.scale.set(1,1,1);
  const lv=b<0?0:clamp((b-.7)/1.7);cream.visible=lv>.01;cream.scale.setScalar(.35+.65*eout(lv));cream.position.y=lerp(.062,.15,lv);cream.wave(t,.004,(b>1.5||c>1.6)?.007:0);
  jug.visible=stream.visible=id==='m4'&&u<3.1;if(jug.visible){const q=eout(u/.45)*(1-eio((u-2.6)/.5));jug.position.set(lerp(1.9,.62,q),.95,0);jug.rotation.z=1.35*clamp((q-.3)/.7);const top=1.13;stream.position.x=0;stream.between(top,cream.position.y,u>.55&&u<2.6?clamp((u-.55)/.2):0);stream.position.x=.1;}
  cream.material.color.set(0xfaf4e2).lerp(Col(0xefe2b4),c<0?0:clamp((c-2)/1.4));
  cheese.visible=c>0&&c<3.2;cheese.at(c);cheese.scale.y=1;{const k=clamp((c-2.3)/.9);cheese.position.y=-.11*k}
  dol.forEach((o,i)=>{F.drop(o,c,1.75+.13*i,[V(-.2,.2,.1),V(.2,.2,-.05),V(.02,.22,.24),V(0,.24,-.2)][i],{h:1.4});const k=eio((c-2.6)/.9);o.position.y-=.2*k;o.scale.y*=Math.max(.05,1-.6*k);o.visible=o.visible&&k<.98});
  flecks.visible=c>2.9;flecks.rotation.y=t*.8;sp.visible=(id==='m4'&&u>2.5)||(c>2.4);F.stir(sp,t,.36,.2);psteam(t,id==='m3'?clamp(u-1):.8)}
 if(id==='m6'){lamb.forEach((o,i)=>{F.drop(o,u,.15+.09*i,spots[i],{h:1.6,spin:4})});toms.at(u);ons.at(u);const k=eio((u-2.6)/1.0);sauce.position.y=lerp(.05,.335,k);sauce.wave(t,.012*k);sauce.visible=u>2.3;ons.position.y=-.02*k;bub.forEach(o=>{const d=o.userData,f=(t*1.5+d.o)%1;o.visible=k>.5&&f<.8;o.position.set(d.x,sauce.position.y,d.z);o.scale.setScalar(.4+1.1*f)});tsteam(t,k)}
 if(dish.visible){const pl=id==='plate';const closed=['hook','quiz','c3','c2','c1'].includes(id);const o=id==='ans'?eio((u-.15)/.8):closed?0:1;const v=pl?u:99;
  const q=eout((v-.3)/1.5);cr.visible=q>.03;cr.scale.set(Math.max(.01,q),Math.min(1,.2+q),Math.max(.01,q));cr.rotation.y=(1-q)*3;const w=back((v-3.0)/.5);pool2.scale.setScalar(Math.max(.001,w));
  top.forEach((m,i)=>F.drop(m,v,2.6+.1*i,m.userData.p,{h:1.4,spin:3}));tt.at(v);par.at(v);
  clo.visible=!pl&&o<.98;clo.position.set(o*.9,.1+1.9*o,-o*.6);clo.rotation.z=-.7*o;if(closed&&id!=='hook')clo.position.y+=.012*Math.abs(Math.sin(t*22));dSteam(t,closed?0:pl?clamp(u-3.5):.8);conf(id==='ans'?u-.35:id==='name'?u+F.scenes.ans.len-.35:-1);dish.rotation.y=closed||pl?0:.25*Math.sin(t*.5)}
 F.overlay(id,u,t,items,{n:14,t:s.id==='name'?s.dur-1.7:0,photos:{ids:['name','end'],list:PICS}});
 const L={};if(id==='hook'||id==='quiz')L.q=['？','y',V(0,.7,.38),id==='hook'?1:eout(u/.3),0,4.2+.25*Math.sin(t*5)];return L}
return {SHOTS,update,BG:{night:new THREE.Color(0x2b2350),lem:new THREE.Color(0xfbeec2),gold:new THREE.Color(0xf7c948),dusk:new THREE.Color(0xe9d5c5)}}}
