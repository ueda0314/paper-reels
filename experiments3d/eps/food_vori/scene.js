// 料理クイズ: ボリボリ（パラグアイ） 鶏肉 → 野菜 → 煮込む → とうもろこし粉 → チーズ → 丸める → スープへ
import food from '../../food.js';
const PHOTO=new Image();PHOTO.src='eps/food_vori/photo.jpg';await PHOTO.decode();  // 正解のあとに見せる実物の写真（CC BY-SA 4.0。切り抜かずに見せる）
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp}=K;const F=food(K);const Col=c=>new THREE.Color(c);
// 骨つき鶏もも
function leg(parent,s=1,cooked=false){const w=F.group(parent),g=F.group(w);g.scale.setScalar(s);const geo=F.lumpGeo(.3,.15,.18,{amp:.05,freq:2.4,seed:3,detail:24,col:(a,n)=>cooked?F.mix(0xe2b070,0xb9793a,clamp((n(3)-.35)*2)):F.mix(0xf3bfa2,0xe89a86,clamp((n(3)-.35)*2)).lerp(Col(0xfbe7c8),clamp((n(7,2)-.62)*4))});
 const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=lerp(1.12,.36,Math.pow(clamp((x+.3)/.62),1.25));p.setY(i,p.getY(i)*k);p.setZ(i,p.getZ(i)*k)}geo.computeVertexNormals();mesh(geo,F.wet(0xffffff,{vertexColors:true,roughness:.35,clearcoat:.7}),V(0,.14,0),g);
 const bm=F.wet(0xfaf3e2,{roughness:.4});const b=mesh(new THREE.CylinderGeometry(.03,.034,.24,16),bm,V(.37,.14,0),g);b.rotation.z=Math.PI/2;for(const z of [-.028,.028])mesh(new THREE.SphereGeometry(.043,18,14),bm,V(.49,.14,z),g);w.skin=g.children[0].material;return w}
const YEL=[0xf2b92e,0xe9a91f,0xf7c94c];const ballG=F.lumpGeo(.088,.084,.088,{amp:.035,freq:3.4,seed:2,detail:14,col:(a,n)=>F.mix(0xf2ae1c,0xd08a10,clamp((n(5)-.4)*1.8)).lerp(Col(0xfff0b8),clamp((n(8,3)-.7)*4))});const ballM=()=>F.wet(0xffffff,{vertexColors:true,roughness:.6,clearcoat:.25});
// ---- 鍋
const pot=F.stage();F.pot(pot,.74,.42,0x2f7f86);const broth=F.liquid(pot,.685,0xe6a020,.3,{transparent:true,opacity:.86,roughness:.12});
const legs=[leg(pot,1.05),leg(pot,1.0),leg(pot,.95)];const legP=[V(-.12,.1,.2),V(.12,.12,-.14),V(-.1,.3,-.02)],legR=[.3,2.7,1.2];
const veg=F.group(pot);const on=[F.onionHalf(veg),F.onionHalf(veg)],pe=[F.pepper(veg),F.pepper(veg)],to=[F.tomato(veg,1),F.tomato(veg,.9)];
const vp=[V(-.42,.3,.26),V(.36,.32,.36),V(.45,.28,.02),V(.32,.28,-.34),V(-.05,.34,.44),V(-.42,.32,-.2)],vo=[on[0],on[1],pe[0],pe[1],to[0],to[1]];
const cut=(n,c,seed,geo)=>F.rain(pot,geo,F.wet(0xffffff,{roughness:.25}),n,(i,r)=>{const a=r()*6.283,d=.6*Math.sqrt(r());return{p:V(d*Math.cos(a),0,d*Math.sin(a)),r:[Math.PI/2+(r()-.5)*.6,(r()-.5)*.6,r()*6],s:.8+.5*r(),c:c[i%c.length]}},{seed});
const cuts=[cut(16,[0x3f9a35,0x2f8a2f],3,new THREE.TorusGeometry(.075,.017,8,18,Math.PI)),cut(18,[0xf4ecc8,0xe9dca5],4,new THREE.TorusGeometry(.08,.012,8,18,Math.PI*1.1)),cut(16,[0xdc3a20,0xe8553a],5,F.lumpGeo(.055,.04,.05,{box:.6,amp:.08,detail:8}))];
const st=F.stream(pot,0xbfe3f2);st.material.transparent=true;st.material.opacity=.75;st.scale.x=st.scale.z=1.8;const jug=F.jug(pot);jug.scale.setScalar(1.35);
const bub=[...Array(18)].map((_,i)=>{const o=mesh(new THREE.SphereGeometry(.028,14,10),F.wet(0xf7d27a,{roughness:.1}),V(0,0,0),pot);const a=i*2.1,d=.62*Math.sqrt(((i*7)%18+1)/19);o.userData={x:d*Math.cos(a),z:d*Math.sin(a),o:(i*.37)%1};return o});const steam=F.steam(pot,{n:12,r:.45,y:.4,h:1.1,op:.3});
// お団子がスープへ
const N=22,inP=[...Array(N)].map((_,i)=>{const a=i*2.4,d=.57*Math.sqrt((i+.6)/N);return V(d*Math.cos(a),.36,d*Math.sin(a))});const inB=inP.map(p=>mesh(ballG,ballM(),p,pot));
// ---- 生地の鉢
const dough=F.stage();F.bowl(dough,.74,.32,0xb5533c);
const corn=F.rain(dough,F.lumpGeo(.015,.011,.015,{amp:.2,freq:2,detail:1}),mat(0xffffff,{roughness:1}),2000,(i,r)=>{const k=i/2000,a=r()*6.283,d=.5*Math.sqrt(r()),H=.12+.3*k*(1-d/.5);return{p:V(d*Math.cos(a),Math.max(.09,H),d*Math.sin(a)),r:[r()*3,r()*3,0],s:.7+.9*r(),c:YEL[i%3]}},{t0:.25,dur:1.5,h:1.5,fall:.33,spread:.05,seed:3});
const pile=mesh(F.lumpGeo(.5,.3,.5,{amp:.03,freq:6,detail:24}),mat(0xf0b52c,{roughness:1}),V(0,.09,0),dough);
const cheese=F.rain(dough,F.lumpGeo(.055,.045,.05,{box:.5,amp:.1,freq:2.5,detail:7}),F.wet(0xffffff,{roughness:.5,clearcoat:.2}),64,(i,r)=>{const a=r()*6.283,d=.46*Math.sqrt(r());return{p:V(d*Math.cos(a),.42-.42*d+.02*r(),d*Math.sin(a)),r:[r()*3,r()*6,r()*3],s:.7+.7*r(),c:[0xfffaf0,0xfdf0d2][i%2]}},{t0:.35,dur:1.0,h:1.4,seed:5});
const ladle=F.group(dough);{const m=new THREE.MeshStandardMaterial({color:0xd5d9de,metalness:1,roughness:.25,side:THREE.DoubleSide});const b=mesh(new THREE.SphereGeometry(.15,32,16,0,6.284,Math.PI/2,Math.PI/2),m,V(0,0,0),ladle);const h=mesh(new THREE.CylinderGeometry(.018,.018,.9,12),m,V(.32,.36,0),ladle);h.rotation.z=-.72;const l=mesh(new THREE.CircleGeometry(.145,32),F.wet(0xe9b040,{roughness:.12}),V(0,-.02,0),ladle);l.rotation.x=-Math.PI/2}
const ds=F.stream(dough,0xe9b040);
const ball=mesh(F.lumpGeo(.42,.25,.4,{amp:.07,freq:2.4,seed:7,detail:28,col:(a,n)=>F.mix(0xf0b52c,0xdc9a1c,clamp((n(5)-.4)*1.8)).lerp(Col(0xfff3c8),clamp((n(8,3)-.66)*5))}),F.wet(0xffffff,{vertexColors:true,roughness:.6,clearcoat:.2}),V(0,.3,0),dough);
// ---- 丸める（木の板に並ぶ）
const tray=F.stage();rbox(1.5,.05,1.2,.025,mat(0x7a4a26,{roughness:.6}),V(0,.03,0),tray);const G=[];for(let r=0;r<4;r++)for(let c=0;c<6;c++)G.push(V(-.55+c*.22,.14,-.4+r*.24));const tb=G.map((p,i)=>mesh(ballG,ballM(),p,tray));
F.rain(tray,F.lumpGeo(.016,.01,.016,{detail:2}),mat(0xf2c048),90,(i,r)=>({p:V((r()-.5)*1.4,.062,(r()-.5)*1.1),r:[0,r()*6,0],s:.6+r()}),{seed:8});
// ---- 完成
const dish=F.stage();F.plate(dish,.86,0xc65a3a);const B=F.group(dish,V(0,.05,0));F.bowl(B,.72,.34,0xfdfbf5);const soup=F.liquid(B,.655,0xe39a1c,.27,{roughness:.14});
const dl=leg(B,.78,true);dl.skin.color.set(0xe0a860);dl.position.set(-.1,.19,-.2);dl.rotation.set(0,.35,.12);const dn=17;const dr=F.rng(4);const dP=[];for(let i=0;i<60&&dP.length<dn;i++){const a=dr()*6.283,d=.55*Math.sqrt(dr());const p=V(d*Math.cos(a),.29+.02*dr(),d*Math.sin(a));if(p.z<0&&Math.abs(p.x+.05)<.4&&p.z>-.36)continue;if(dP.every(q=>q.distanceTo(p)>.158))dP.push(p)}dP.push(V(.16,.4,.16),V(-.12,.4,.2));dP.forEach((p,i)=>{const o=mesh(ballG,ballM(),p,B);o.rotation.set(i,i*2,0)});
const sc=(n,c,seed,geo)=>F.rain(B,geo,F.wet(0xffffff,{roughness:.25}),n,(i,r)=>{const a=r()*6.283,d=.58*Math.sqrt(r());return{p:V(d*Math.cos(a),.278,d*Math.sin(a)),r:[Math.PI/2+(r()-.5)*.4,0,r()*6],s:.7+.4*r(),c:c[i%c.length]}},{seed});
sc(8,[0x3f9a35,0x2f8a2f],3,new THREE.TorusGeometry(.07,.015,8,18,Math.PI));sc(8,[0xdc3a20],5,F.lumpGeo(.045,.03,.04,{box:.6,amp:.08,detail:8}));F.rain(B,new THREE.BoxGeometry(.026,.004,.016),mat(0x55752a),70,(i,r)=>{const a=r()*6.283,d=.55*Math.sqrt(r());return{p:V(d*Math.cos(a),.283,d*Math.sin(a)),r:[0,r()*6,0],s:.7+.7*r()}},{seed:9});
const clo=F.cloche(dish),dSteam=F.steam(dish,{n:12,r:.35,y:.4}),conf=F.confetti(dish);
const Q=[V(.35,3.0,3.5),V(0,.42,0)],tp=[V(.1,3.3,2.8),V(0,.34,0)],Hi=[V(0,2.5,4.3),V(0,.62,0)];
const sh=(a,b,bg,f=30)=>[a[0],a[1],b[0],b[1],bg,f];const z=(q,k,dx=0)=>[q[0].clone().multiplyScalar(k).add(V(dx,0,0)),q[1]];
const SHOTS={hook:sh(z(Q,1.02),z(Q,.95),'night'),m1:sh(z(Q,1.02),z(Q,.96),'cream'),m2:sh(z(tp,1.06),z(tp,1),'mint'),m3:sh(Hi,z(Hi,.95),'sky'),g1:sh(z(Q,.97,-.5),z(Q,.92,.5),'lav'),m4:sh(z(Q,1),z(Q,.94),'lem'),m5:sh(z(tp,1.04),z(tp,.97),'rose'),roll:sh(z(tp,1.0),z(tp,.92),'mint'),m6:sh(z(tp,1.06),z(tp,.96),'sky'),
 quiz:sh(z(Q,1.0),z(Q,.96),'night'),c3:sh(z(Q,.95),z(Q,.94),'night'),c2:sh(z(Q,.92),z(Q,.91),'night'),c1:sh(z(Q,.89),z(Q,.88),'night'),ans:sh(z(Q,1.0),z(Q,.86),'gold'),name:sh(z(Q,.86,.35),z(Q,.8,-.35),'gold'),end:sh(z(tp,1),z(tp,.94),'gold'),cite:sh(z(Q,.9),z(Q,.88),'cream'),outro:sh(z(Q,.9),z(Q,.88),'cream')};
const items=[['m1',.4,'骨つき鶏肉'],['m2',.4,'玉ねぎ'],['m2',1.1,'ピーマン'],['m2',1.8,'トマト'],['m4',.4,'とうもろこしの粉'],['m5',.4,'チーズ']];
const DISH=['hook','quiz','c3','c2','c1','ans','name','end','cite','outro'],POT=['m1','m2','m3','g1','m6'];
function update(id,u,t,s){
 const n=POT.indexOf(id);pot.visible=n>=0;dough.visible=id==='m4'||id==='m5';tray.visible=id==='roll';dish.visible=DISH.includes(id);const at=k=>n<k?-1:n===k?u:99;
 if(pot.visible){const w=at(2);const lv=clamp((w-.4)/1.2),ck=clamp((w-1.5)/1.0);
  legs.forEach((l,i)=>{l.userData.ry=0;F.drop(l,at(0),.12+.28*i,legP[i],{h:1.8});l.rotation.y=legR[i];l.skin.color.set(0xffffff).lerp(Col(0xd9a860),ck);l.position.y-=.06*ck*(i===2?1.6:1)});
  vo.forEach((o,i)=>{F.drop(o,at(1),[.2,.35,.9,1.05,1.6,1.75][i],vp[i],{h:1.6,spin:3});o.visible=o.visible&&w<1.5});
  broth.visible=lv>.01;broth.position.y=lerp(.08,.33,lv);broth.scale.setScalar(.93+.07*lv);broth.wave(t,.006+.012*ck);broth.material.color.set(0xd9ecf2).lerp(Col(0xe6a020),ck);
  cuts.forEach((c,i)=>{c.visible=w>=1.5;c.at(99);c.position.y=broth.position.y+.012+.006*Math.sin(t*4+i);c.rotation.y=.12*Math.sin(t*.8+i)});
  const pour=id==='m3'&&u<1.9;jug.visible=pour;const q=eout(u/.35)*(1-eio((u-1.5)/.35));jug.position.set(lerp(1.9,.72,q),1.0,.15);jug.rotation.z=1.35*clamp((q-.3)/.7);st.position.set(.2,0,.15);st.between(1.17,broth.position.y,pour&&u>.35&&u<1.55?clamp((u-.35)/.15):0);
  bub.forEach(o=>{const d=o.userData,f=(t*1.5+d.o)%1;o.visible=ck>.5&&f<.8;o.position.set(d.x,broth.position.y,d.z);o.scale.setScalar(.4+1.1*f)});steam(t,ck);
  inB.forEach((b,i)=>{const t0=.35+.115*i,k=(u-t0)/.42;b.visible=id==='m6'&&k>0;const p=inP[i];if(k<1)F.arc(b,k,V(1.1,1.0,.5),p,.35);else{const e=u-t0-.42;b.position.set(p.x,p.y+.0-.07*Math.exp(-e*4)*Math.cos(e*13)+.008*Math.sin(t*4+i),p.z)}b.rotation.set(i+4*Math.min(1,k),i*2,0)})}
 if(dough.visible){const f=id==='m5'?u:-1;corn.at(id==='m4'?u:99);const mx=clamp((f-2.3)/1.0);corn.visible=mx<.5;pile.visible=mx<.5&&(id==='m5'||u>.85);{const k=id==='m4'?clamp((u-.6)/1.5):1;pile.scale.set(.7+.3*k,Math.max(.01,k),.7+.3*k)}
  cheese.visible=f>0&&mx<.5;cheese.at(f);ball.visible=mx>=.4;const sq=.1*Math.sin(u*11)*(1-clamp((u-3.4)/.4));ball.scale.set(1+sq,1-sq,1+sq*.5);ball.rotation.y=u*1.6;ball.position.y=.29-.1*sq;
  const lq=f>0?eout((f-1.4)/.35)*(1-eio((f-2.35)/.3)):0;ladle.visible=lq>.01;ladle.position.set(lerp(1.6,.12,lq),.92,.05);ladle.rotation.z=.75*clamp((f-1.7)/.25);ds.position.set(-.01,0,.05);ds.between(.86,.42,f>1.85&&f<2.4?clamp((f-1.85)/.12):0)}
 if(id==='roll')tb.forEach((b,i)=>{const t0=.15+.115*i,k=clamp((u-t0)/.4);b.visible=k>0;const p=G[i];b.position.set(p.x,p.y,lerp(1.5,p.z,eout(k)));b.rotation.set(-(1-eout(k))*12+i,0,i);const w=1+.08*Math.exp(-Math.max(0,u-t0-.35)*8)*Math.sin((u-t0)*25);b.scale.set(w,2-w,w)});
 if(dish.visible){const closed=['hook','quiz','c3','c2','c1'].includes(id);const o=id==='ans'?eio((u-.15)/.8):closed?0:1;soup.wave(t,.003);
  clo.visible=o<.98;clo.scale.setScalar(1.06);clo.position.set(o*.9,.1+1.9*o,-o*.6);clo.rotation.z=-.7*o;B.visible=!closed;if(closed&&id!=='hook')clo.position.y+=.012*Math.abs(Math.sin(t*22));dSteam(t,closed?0:.8);conf(id==='ans'?u-.35:id==='name'?u+F.scenes.ans.len-.35:-1);dish.rotation.y=closed?0:.25*Math.sin(t*.5)}
 F.overlay(id,u,t,items,{n:57,t:s.id==='name'?s.dur-1.7:0,photo:{img:PHOTO,ids:['name','end'],full:true,note:'写真：Overkill53（CC BY-SA 4.0）'}});
 const L={};if(id==='hook'||id==='quiz')L.q=['？','y',V(0,.7,.38),id==='hook'?1:eout(u/.3),0,4.2+.25*Math.sin(t*5)];return L}
return {SHOTS,update,BG:{night:new THREE.Color(0x2b2350),lem:new THREE.Color(0xfbeec2),gold:new THREE.Color(0xf7c948)}}}
